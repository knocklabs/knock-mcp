/**
 * Serves full input schemas a piece at a time, so an agent never has to load
 * a whole workflow definition schema up front. tools/list carries a compact
 * schema (see src/schema-compact.ts); get_tool_schema, and exec's info and
 * schema commands, serve the rest from here.
 */
import type { CallToolResult } from "@modelcontextprotocol/server";
import { z } from "zod";

import type { CatalogEntry } from "../catalog";
import { pruneDefs } from "../overrides/helpers";
import { SCHEMA_LOOKUP_TOOL } from "../schema-compact";
import type { JSONSchema } from "../tool-types";
import { handwritten, type HandwrittenTool } from "./types";

/** A schema is returned whole, with every definition it uses, up to this size. */
export const MAX_LOOKUP_CHARS = 16_000;

/** How a reply tells the agent to fetch a field or a definition. */
export interface LookupSyntax {
  field(tool: string, path: string): string;
  definition(tool: string, name: string): string;
}

export const LOOKUP_TOOL_SYNTAX: LookupSyntax = {
  field: (tool, path) => `${SCHEMA_LOOKUP_TOOL} {"tool": "${tool}", "field": "${path}"}`,
  definition: (tool, name) => `${SCHEMA_LOOKUP_TOOL} {"tool": "${tool}", "definition": "${name}"}`,
};

const text = (body: string, isError = false): CallToolResult => ({
  content: [{ type: "text", text: body }],
  ...(isError ? { isError: true } : {}),
});

const defsOf = (root: JSONSchema) => (root.$defs ?? {}) as Record<string, JSONSchema>;
const refName = (ref: string) => ref.replace("#/$defs/", "");

export const describeAccess = (entry: CatalogEntry) =>
  entry.annotations.readOnlyHint
    ? "read-only"
    : entry.annotations.destructiveHint
      ? "write, destructive"
      : "write";

/** Follows a dotted path through properties, array items, unions and `$defs`. */
function resolveField(root: JSONSchema, path: string): JSONSchema | undefined {
  const defs = defsOf(root);
  const deref = (node: JSONSchema): JSONSchema => {
    let current = node;
    for (let i = 0; i < 20 && typeof current.$ref === "string"; i++) {
      current = defs[refName(current.$ref)] ?? {};
    }
    return current;
  };
  const step = (node: JSONSchema, segment: string, depth = 0): JSONSchema | undefined => {
    if (depth > 10) return undefined;
    const resolved = deref(node);
    const properties = resolved.properties as Record<string, JSONSchema> | undefined;
    if (properties?.[segment]) return properties[segment];
    if (resolved.items) return step(resolved.items as JSONSchema, segment, depth + 1);
    for (const variant of ((resolved.anyOf ?? resolved.oneOf ?? resolved.allOf) as
      | JSONSchema[]
      | undefined) ?? []) {
      const found = step(variant, segment, depth + 1);
      if (found) return found;
    }
    return undefined;
  };
  let node: JSONSchema | undefined = root;
  for (const segment of path.split(".").filter(Boolean)) {
    if (!node) return undefined;
    node = step(node, segment);
  }
  return node && deref(node);
}

/** The schema at a dotted path, with the `$defs` it reaches. */
export function fieldSchema(root: JSONSchema, path: string): JSONSchema | undefined {
  const node = resolveField(root, path);
  return node && pruneDefs({ ...node, $defs: defsOf(root) });
}

/** Definitions a node refers to directly, not through other definitions. */
function directRefs(node: unknown, found = new Set<string>()): Set<string> {
  if (Array.isArray(node)) node.forEach((child) => directRefs(child, found));
  else if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      if (key === "$ref" && typeof value === "string") found.add(refName(value));
      else if (key !== "$defs") directRefs(value, found);
    }
  }
  return found;
}

const firstSentence = (description: unknown) => {
  const line = String(description ?? "")
    .split("\n")[0]
    .trim();
  const end = line.search(/\.\s/);
  return end > 0 ? line.slice(0, end + 1) : line;
};

/**
 * A schema whole, with the definitions it reaches, when that fits. Otherwise
 * the schema with as many levels of definitions as fit whole (a level is
 * every definition the previous level refers to), and a list of the next
 * level, each fetched on its own. Workflow steps take this path: the steps
 * field and the WorkflowStep union fit, and each step type is listed.
 */
function renderSchema(
  tool: string,
  node: JSONSchema,
  defs: Record<string, JSONSchema>,
  syntax: LookupSyntax,
): string {
  const whole = JSON.stringify(pruneDefs({ ...node, $defs: defs }));
  if (whole.length <= MAX_LOOKUP_CHARS) return whole;
  const { $defs: _, ...shallow } = node;
  const included: Record<string, JSONSchema> = {};
  let size = JSON.stringify(shallow).length;
  let level = [...directRefs(shallow)].filter((name) => defs[name]);
  while (level.length) {
    const levelSize = level.reduce((sum, name) => sum + JSON.stringify(defs[name]).length, 0);
    if (size + levelSize > MAX_LOOKUP_CHARS) break;
    size += levelSize;
    for (const name of level) included[name] = defs[name];
    const next = new Set<string>();
    for (const name of level) directRefs(defs[name], next);
    level = [...next].filter((name) => defs[name] && !included[name]);
  }
  let body = JSON.stringify(
    Object.keys(included).length ? { ...shallow, $defs: included } : shallow,
  );
  if (body.length > MAX_LOOKUP_CHARS) {
    body = `${body.slice(0, MAX_LOOKUP_CHARS)}\n--- TRUNCATED --- Ask for a deeper field instead.`;
  }
  const list = level.sort().map((name) => {
    const withDefs = JSON.stringify(pruneDefs({ ...defs[name], $defs: defs })).length;
    const about = firstSentence(defs[name].description);
    return `- ${name} (${withDefs.toLocaleString()} chars with its definitions)${about ? `: ${about}` : ""}`;
  });
  return `${body}\n\nWith every definition it uses, this schema is ${whole.length.toLocaleString()} characters, so these definitions ($ref "#/$defs/<name>") are left out. Fetch the ones you need, for example ${syntax.definition(tool, level[0] ?? "Name")}:\n${list.join("\n")}`;
}

export function describeTool(entry: CatalogEntry, syntax: LookupSyntax, callHint: string): string {
  const generated = entry.generated;
  const header = [
    `${entry.name}: ${entry.title}`,
    generated
      ? `${generated.method} ${generated.path} (${generated.api === "mapi" ? "Management API" : "public API"})`
      : undefined,
    `Toolset: ${entry.toolset}. Access: ${describeAccess(entry)}. ${callHint}`,
    "",
    entry.description,
  ].filter((line) => line !== undefined);
  const full = JSON.stringify(entry.inputSchema);
  if (full.length <= MAX_LOOKUP_CHARS) {
    return `${header.join("\n")}\n\nInput schema:\n${full}`;
  }
  const fields = entry.summarizedFields.map(
    (path) => `- ${path}: ${syntax.field(entry.name, path)}`,
  );
  return `${header.join("\n")}\n\nThe full input schema is ${full.length.toLocaleString()} characters. This is the summarized schema; fetch each summarized field before building its value:\n${fields.join("\n")}\n\nInput schema (summarized):\n${JSON.stringify(entry.listedSchema)}`;
}

export function describeField(
  entry: CatalogEntry,
  path: string,
  syntax: LookupSyntax,
): string | undefined {
  const node = resolveField(entry.inputSchema, path);
  return node && renderSchema(entry.name, node, defsOf(entry.inputSchema), syntax);
}

export function describeDefinition(
  entry: CatalogEntry,
  name: string,
  syntax: LookupSyntax,
): string | undefined {
  const defs = defsOf(entry.inputSchema);
  return Object.hasOwn(defs, name) ? renderSchema(entry.name, defs[name], defs, syntax) : undefined;
}

/** get_tool_schema: listed in tools mode, next to tools whose schemas were summarized. */
export function schemaLookupTool(available: CatalogEntry[]): HandwrittenTool {
  const byName = new Map(available.map((entry) => [entry.name, entry]));
  return handwritten({
    name: SCHEMA_LOOKUP_TOOL,
    toolset: "meta",
    title: "Get a Knock tool's full input schema",
    description: `Returns the full input schema of another Knock tool, or one field or definition of it. Large fields, such as a workflow's steps or a template, are summarized in the tool list: their description says to call ${SCHEMA_LOOKUP_TOOL}. Fetch them before building their values rather than guessing. A field is a dotted path through objects and arrays, such as workflow.steps or workflow.steps.template. A schema too large to return whole lists the definitions it uses (such as WorkflowEmailStep), each fetched with definition.`,
    schema: z.object({
      tool: z.string().min(1).describe("The tool's name, such as upsert_workflow"),
      field: z
        .string()
        .optional()
        .describe("A dotted path to one field, such as workflow.steps. Omit for the whole tool."),
      definition: z
        .string()
        .optional()
        .describe('A definition named in an earlier answer, such as "WorkflowEmailStep"'),
    }),
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    run: async ({ tool, field, definition }) => {
      const entry = byName.get(tool);
      if (!entry) return text(`No tool named ${tool} is available on this connection.`, true);
      if (definition) {
        const found = describeDefinition(entry, definition, LOOKUP_TOOL_SYNTAX);
        return found
          ? text(found)
          : text(`${tool}'s input schema has no definition named ${definition}.`, true);
      }
      if (field) {
        const found = describeField(entry, field, LOOKUP_TOOL_SYNTAX);
        return found ? text(found) : text(`${tool} has no field ${field}.`, true);
      }
      return text(describeTool(entry, LOOKUP_TOOL_SYNTAX, `Call it as ${tool}.`));
    },
  });
}
