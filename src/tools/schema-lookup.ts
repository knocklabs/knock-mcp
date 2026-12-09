/**
 * Serves tools' full input schemas a piece at a time: exec's info and schema
 * commands, and get_tool_schema in tools mode, where tools/list carries
 * summarized schemas (see src/registry/summarize.ts). A schema too big to
 * return whole comes back as a summary whose complex fields each say how to
 * fetch them next.
 */
import type { CallToolResult, McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

import { pruneDefs } from "../overrides/schema";
import {
  fullInputSchema,
  SCHEMA_LOOKUP_TOOL,
  type JsonSchema,
  type RegisteredTool,
} from "../registry";
import { resolveName } from "./names";

type Node = Record<string, unknown>;

/** How a summary tells the agent to fetch a field it doesn't expand. */
export interface LookupSyntax {
  field(tool: string, path: string): string;
  /** Schemas up to this many characters come back whole. */
  limit: number;
}

/** exec's syntax: nothing was loaded up front there, so it returns more at once. */
export const EXEC_LOOKUP: LookupSyntax = {
  field: (tool, path) => `Run exec with command "schema", tool "${tool}", field "${path}".`,
  limit: 48_000,
};

/** get_tool_schema's syntax. Smaller, since tools-mode clients already hold every tool. */
export const TOOL_LOOKUP: LookupSyntax = {
  field: (tool, path) => `Call ${SCHEMA_LOOKUP_TOOL} with {"tool": "${tool}", "field": "${path}"}.`,
  limit: 16_000,
};

function isNode(value: unknown): value is Node {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function kind(tool: RegisteredTool): string {
  if (tool.annotations.readOnlyHint) return "read";
  return tool.annotations.destructiveHint ? "write, destructive" : "write";
}

function deref(node: unknown, root: JsonSchema): unknown {
  let current = node;
  const seen = new Set<string>();
  while (
    isNode(current) &&
    typeof current.$ref === "string" &&
    current.$ref.startsWith("#/$defs/")
  ) {
    const name = current.$ref.slice("#/$defs/".length);
    if (seen.has(name)) break;
    seen.add(name);
    current = isNode(root.$defs) ? root.$defs[name] : undefined;
  }
  return current;
}

function describeType(node: unknown, root: JsonSchema): string {
  const resolved = deref(node, root);
  if (!isNode(resolved)) return "any";
  if (Array.isArray(resolved.enum))
    return `one of ${resolved.enum.map((v) => JSON.stringify(v)).join(", ")}`;
  const variants = (resolved.anyOf ?? resolved.oneOf) as unknown[] | undefined;
  if (Array.isArray(variants)) return variants.map((v) => describeType(v, root)).join(" | ");
  if (Array.isArray(resolved.allOf) && resolved.allOf.length === 1)
    return describeType(resolved.allOf[0], root);
  const type = Array.isArray(resolved.type)
    ? resolved.type.join(" | ")
    : String(resolved.type ?? "object");
  if (type === "array") return `array of ${describeType(resolved.items, root)}`;
  return type;
}

function isComplex(node: unknown, root: JsonSchema): boolean {
  const resolved = deref(node, root);
  if (!isNode(resolved)) return false;
  return Boolean(
    resolved.properties || resolved.items || resolved.anyOf || resolved.oneOf || resolved.allOf,
  );
}

/** A drill-down hint for a field the summary doesn't expand. */
function next(syntax: LookupSyntax, toolName: string, field: string): string {
  return `DO NOT GUESS this shape. ${syntax.field(toolName, field)}`;
}

function refName(node: unknown): string | undefined {
  return isNode(node) && typeof node.$ref === "string" && node.$ref.startsWith("#/$defs/")
    ? node.$ref.slice("#/$defs/".length)
    : undefined;
}

/**
 * A compact view of a schema too big to return whole: an object's fields,
 * an array's items or a union's variants, each complex part with a hint
 * naming the field (or `$defs.<Name>`) to ask for next.
 */
function summarise(
  node: unknown,
  root: JsonSchema,
  toolName: string,
  path: string,
  syntax: LookupSyntax,
): Node {
  const resolved = deref(node, root);
  if (!isNode(resolved)) return { type: describeType(node, root) };
  const prefix = path ? `${path}.` : "";

  const variants = (resolved.anyOf ?? resolved.oneOf) as unknown[] | undefined;
  if (Array.isArray(variants) && !isNode(resolved.properties)) {
    return {
      one_of: variants.map((variant) => {
        const name = refName(variant);
        const target = deref(variant, root);
        const description =
          isNode(target) && typeof target.description === "string" ? target.description : undefined;
        return {
          ...(name ? { def: name } : { type: describeType(variant, root) }),
          ...(description ? { description: truncate(description) } : {}),
          ...(name && isComplex(variant, root)
            ? { next: next(syntax, toolName, `$defs.${name}`) }
            : {}),
        };
      }),
    };
  }

  if (resolved.items !== undefined && !isNode(resolved.properties)) {
    return { type: "array", items: summarise(resolved.items, root, toolName, path, syntax) };
  }

  const properties = isNode(resolved.properties) ? resolved.properties : {};
  const required = new Set(Array.isArray(resolved.required) ? (resolved.required as string[]) : []);
  const fields: Node = {};
  for (const [name, schema] of Object.entries(properties)) {
    const target = deref(schema, root);
    const field: Node = { type: describeType(schema, root), required: required.has(name) };
    const description =
      isNode(schema) && typeof schema.description === "string"
        ? schema.description
        : isNode(target) && typeof target.description === "string"
          ? target.description
          : undefined;
    if (description) field.description = truncate(description);
    if (isComplex(schema, root)) field.next = next(syntax, toolName, `${prefix}${name}`);
    fields[name] = field;
  }
  return { summarised: true, fields };
}

function truncate(value: string): string {
  return value.length > 300 ? `${value.slice(0, 300)}…` : value;
}

/**
 * Finds the subschema at a dot path (`workflow.steps`), stepping through refs,
 * arrays and unions. `$defs.<Name>` starts from a named definition.
 */
function resolveField(root: JsonSchema, path: string): unknown {
  const segments = path.split(".").filter(Boolean);
  let node: unknown = root;
  if (segments[0] === "$defs") {
    const name = segments[1] ?? "";
    node = isNode(root.$defs) && Object.hasOwn(root.$defs, name) ? root.$defs[name] : undefined;
    segments.splice(0, 2);
  }
  for (const segment of segments) {
    if (node === undefined) return undefined;
    node = findProperty(node, segment, root);
  }
  return node;
}

function findProperty(node: unknown, name: string, root: JsonSchema): unknown {
  const resolved = deref(node, root);
  if (!isNode(resolved)) return undefined;
  if (isNode(resolved.properties) && Object.hasOwn(resolved.properties, name))
    return resolved.properties[name];
  if (resolved.items !== undefined) return findProperty(resolved.items, name, root);
  for (const key of ["allOf", "anyOf", "oneOf"]) {
    const variants = resolved[key];
    if (!Array.isArray(variants)) continue;
    for (const variant of variants) {
      const found = findProperty(variant, name, root);
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

function schemaWithDefs(node: unknown, root: JsonSchema): JsonSchema {
  const base = isNode(node) ? node : {};
  return pruneDefs({ ...base, $defs: root.$defs });
}

/** A tool's description and full input schema, summarized when it's too big to return whole. */
export function describeTool(
  tool: RegisteredTool,
  syntax: LookupSyntax,
  extra: Record<string, unknown> = {},
): unknown {
  const schema = fullInputSchema(tool);
  const whole = JSON.stringify(schema).length <= syntax.limit;
  return {
    name: tool.name,
    title: tool.title,
    description: tool.description,
    toolset: tool.toolset,
    kind: kind(tool),
    ...extra,
    input_schema: whole ? schema : summarise(schema, schema, tool.name, "", syntax),
  };
}

/**
 * One field of a tool's full input schema (a dot path, or `$defs.<Name>`),
 * with the definitions it uses, or a summary when that's too big.
 */
export function describeField(tool: RegisteredTool, field: string, syntax: LookupSyntax): unknown {
  const root = fullInputSchema(tool);
  const node = resolveField(root, field);
  if (node === undefined) return undefined;
  const withDefs = schemaWithDefs(node, root);
  if (JSON.stringify(withDefs).length <= syntax.limit)
    return { tool: tool.name, field, schema: withDefs };
  return { tool: tool.name, field, schema: summarise(node, root, tool.name, field, syntax) };
}

function text(value: unknown, isError = false): CallToolResult {
  return {
    content: [
      { type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) },
    ],
    ...(isError ? { isError: true } : {}),
  };
}

const LOOKUP_TITLE = "Get a Knock tool's full input schema";

/**
 * get_tool_schema: registered in tools mode when a listed tool has summarized
 * fields. Serves the full schema of any tool this connection lists.
 */
export function registerSchemaLookupTool(server: McpServer, tools: RegisteredTool[]): void {
  const byName = new Map(tools.map((t) => [t.name, t]));
  server.registerTool(
    SCHEMA_LOOKUP_TOOL,
    {
      title: LOOKUP_TITLE,
      description: `Returns the full input schema of another Knock tool, or one field or definition of it. Large fields, such as a workflow's steps, are summarized in the tool list, and their description says to call ${SCHEMA_LOOKUP_TOOL}: fetch them before building their values rather than guessing. A field is a dot path through objects and arrays, such as workflow.steps. A schema too large to return whole comes back summarized, and each complex part says which field or definition to fetch next.`,
      inputSchema: z.object({
        tool: z.string().min(1).describe("The tool's name, such as upsert_workflow"),
        field: z
          .string()
          .optional()
          .describe("A dot path to one field, such as workflow.steps. Omit for the whole tool."),
        definition: z
          .string()
          .optional()
          .describe('A definition named in an earlier answer, such as "WorkflowStep"'),
      }),
      annotations: {
        title: LOOKUP_TITLE,
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ tool: name, field, definition }) => {
      const tool = byName.get(name) ?? byName.get(resolveName(name, byName.keys()) ?? "");
      if (!tool) return text(`No tool named ${name} is listed on this connection.`, true);
      if (definition || field) {
        const path = definition ? `$defs.${definition}` : (field as string);
        const found = describeField(tool, path, TOOL_LOOKUP);
        if (found !== undefined) return text(found);
        return text(
          definition
            ? `${tool.name}'s input schema has no definition named ${definition}.`
            : `${tool.name} has no field ${field}. Call ${SCHEMA_LOOKUP_TOOL} with just the tool to see its fields.`,
          true,
        );
      }
      return text(describeTool(tool, TOOL_LOOKUP));
    },
  );
}
