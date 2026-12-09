import type { CallToolResult, ServerContext } from "@modelcontextprotocol/server";
import { z } from "zod";

import type { CatalogEntry } from "../catalog";
import { pruneDefs } from "../overrides/helpers";
import type { JSONSchema } from "../tool-types";
import { handwritten, type HandwrittenTool } from "./types";

/** `info` returns a whole input schema up to this size, and a summary above it. */
export const MAX_INFO_CHARS = 48_000;
const SEARCH_LIMIT = 15;

export interface ExecDeps {
  /** Every tool the connection's URL allows, including exec-only ones. */
  available: CatalogEntry[];
  call(entry: CatalogEntry, args: unknown, ctx: ServerContext): Promise<CallToolResult>;
}

const text = (body: string, isError = false): CallToolResult => ({
  content: [{ type: "text", text: body }],
  ...(isError ? { isError: true } : {}),
});

const describeAccess = (entry: CatalogEntry) =>
  entry.annotations.readOnlyHint
    ? "read-only"
    : entry.annotations.destructiveHint
      ? "write, destructive"
      : "write";

function search(deps: ExecDeps, query: string): CallToolResult {
  const terms = query
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);
  if (!terms.length)
    return text("Usage: search <words>, for example: search workflow commit", true);
  const scored = deps.available
    .map((entry) => {
      const name = entry.name.toLowerCase();
      const haystack = `${entry.title} ${entry.description} ${entry.toolset}`.toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (name.includes(term)) score += 3;
        else if (haystack.includes(term)) score += 1;
      }
      return { entry, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name))
    .slice(0, SEARCH_LIMIT);
  if (!scored.length) return text(`No tools match "${query}".`);
  const lines = scored.map(
    ({ entry }) => `- ${entry.name} (${entry.toolset}, ${describeAccess(entry)}): ${entry.title}`,
  );
  return text(`${lines.join("\n")}\n\nRun "info <tool>" for a tool's arguments.`);
}

function find(deps: ExecDeps, name: string | undefined): CatalogEntry | string {
  if (!name) return "Name a tool.";
  const entry = deps.available.find((e) => e.name === name);
  return (
    entry ??
    `No tool named ${name} is available on this connection. Run "search <words>" to find one.`
  );
}

function typeOf(schema: JSONSchema, defs: Record<string, JSONSchema>): string {
  const ref = schema.$ref;
  if (typeof ref === "string") return ref.replace("#/$defs/", "");
  if (schema.type)
    return Array.isArray(schema.type) ? schema.type.join(" | ") : String(schema.type);
  const union = (schema.anyOf ?? schema.oneOf) as JSONSchema[] | undefined;
  if (union) return union.map((s) => typeOf(s, defs)).join(" | ");
  return "any";
}

function isComplex(schema: JSONSchema): boolean {
  return Boolean(schema.$ref || schema.anyOf || schema.oneOf || schema.properties || schema.items);
}

function info(deps: ExecDeps, name: string | undefined): CallToolResult {
  const entry = find(deps, name);
  if (typeof entry === "string") return text(entry, true);
  const generated = entry.generated;
  const header = [
    `${entry.name}: ${entry.title}`,
    generated
      ? `${generated.method} ${generated.path} (${generated.api === "mapi" ? "Management API" : "public API"})`
      : undefined,
    `Toolset: ${entry.toolset}. Access: ${describeAccess(entry)}. Call it with ${entry.annotations.readOnlyHint ? "exec_read or exec_write" : "exec_write"}.`,
    "",
    entry.description,
  ].filter((line) => line !== undefined);

  const schema = JSON.stringify(entry.inputSchema);
  if (schema.length <= MAX_INFO_CHARS) {
    return text(`${header.join("\n")}\n\nInput schema:\n${schema}`);
  }
  const defs = (entry.inputSchema.$defs ?? {}) as Record<string, JSONSchema>;
  const required = new Set((entry.inputSchema.required as string[] | undefined) ?? []);
  const fields = Object.entries(
    (entry.inputSchema.properties ?? {}) as Record<string, JSONSchema>,
  ).map(
    ([field, child]) =>
      `- ${field}${required.has(field) ? " (required)" : ""}: ${typeOf(child, defs)}${
        child.description ? `. ${String(child.description).split("\n")[0]}` : ""
      }${isComplex(child) ? ` Run "schema ${entry.name} ${field}" before guessing its shape.` : ""}`,
  );
  return text(
    `${header.join("\n")}\n\nThe input schema is ${schema.length.toLocaleString()} characters, too large to show whole. Top-level fields:\n${fields.join("\n")}`,
  );
}

/** Follows a dotted path through properties, array items, unions and `$defs`. */
export function fieldSchema(root: JSONSchema, path: string): JSONSchema | undefined {
  const defs = (root.$defs ?? {}) as Record<string, JSONSchema>;
  const deref = (node: JSONSchema): JSONSchema => {
    let current = node;
    for (let i = 0; i < 20 && typeof current.$ref === "string"; i++) {
      current = defs[current.$ref.replace("#/$defs/", "")] ?? {};
    }
    return current;
  };
  const step = (node: JSONSchema, segment: string): JSONSchema | undefined => {
    const resolved = deref(node);
    const properties = resolved.properties as Record<string, JSONSchema> | undefined;
    if (properties?.[segment]) return properties[segment];
    if (resolved.items) return step(resolved.items as JSONSchema, segment);
    for (const variant of ((resolved.anyOf ?? resolved.oneOf ?? resolved.allOf) as
      | JSONSchema[]
      | undefined) ?? []) {
      const found = step(variant, segment);
      if (found) return found;
    }
    return undefined;
  };
  let node: JSONSchema | undefined = root;
  for (const segment of path.split(".").filter(Boolean)) {
    if (!node) return undefined;
    node = step(node, segment);
  }
  if (!node) return undefined;
  return pruneDefs({ ...deref(node), $defs: defs });
}

function schema(
  deps: ExecDeps,
  name: string | undefined,
  path: string | undefined,
): CallToolResult {
  const entry = find(deps, name);
  if (typeof entry === "string") return text(entry, true);
  if (!path) return text(`Usage: schema ${entry.name} <field.path>`, true);
  const found = fieldSchema(entry.inputSchema, path);
  if (!found) return text(`${entry.name} has no field ${path}.`, true);
  const body = JSON.stringify(found);
  return text(
    body.length <= MAX_INFO_CHARS
      ? body
      : `${body.slice(0, MAX_INFO_CHARS)}\n--- TRUNCATED --- Ask for a deeper path, such as ${path}.<field>.`,
  );
}

async function call(
  deps: ExecDeps,
  rest: string,
  ctx: ServerContext,
  writes: boolean,
): Promise<CallToolResult> {
  const match = rest.match(/^(\S+)\s*([\s\S]*)$/);
  const entry = find(deps, match?.[1]);
  if (typeof entry === "string") return text(entry, true);
  if (!writes && !entry.annotations.readOnlyHint) {
    return text(`${entry.name} changes data, so exec_read can't run it. Use exec_write.`, true);
  }
  let args: unknown = {};
  const json = match?.[2]?.trim();
  if (json) {
    try {
      args = JSON.parse(json);
    } catch (error) {
      return text(`The arguments aren't valid JSON: ${(error as Error).message}`, true);
    }
  }
  return deps.call(entry, args, ctx);
}

const COMMANDS = `Commands:
- search <words>: find tools by name, description or toolset
- info <tool>: a tool's description and input schema
- schema <tool> <field.path>: the schema of one field, for large inputs
- call <tool> <json arguments>: run a tool, e.g. call list_workflows {"limit": 10}`;

function execTool(deps: ExecDeps, writes: boolean): HandwrittenTool {
  const name = writes ? "exec_write" : "exec_read";
  return handwritten({
    name,
    toolset: "exec",
    title: writes ? "Run a Knock tool (read or write)" : "Run a read-only Knock tool",
    description: `Find and run Knock API tools without loading every tool definition. ${
      writes
        ? "Runs any available tool, including ones that create, change or delete data."
        : "Runs read-only tools only; use exec_write for anything that changes data."
    } Start with search, then info, then call.\n\n${COMMANDS}`,
    schema: z.object({
      command: z
        .string()
        .min(1)
        .describe('One command, such as "search workflows" or "call get_workflow {...}"'),
    }),
    annotations: writes
      ? { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true }
      : { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    run: async ({ command }, ctx) => {
      const trimmed = command.trim();
      const [verb = "", ...words] = trimmed.split(/\s+/);
      const rest = trimmed.slice(verb.length).trim();
      switch (verb.toLowerCase()) {
        case "search":
          return search(deps, rest);
        case "info":
          return info(deps, words[0]);
        case "schema":
          return schema(deps, words[0], words[1]);
        case "call":
          return call(deps, rest, ctx, writes);
        default:
          return text(`Unknown command "${verb}".\n\n${COMMANDS}`, true);
      }
    },
  });
}

/** exec_read, plus exec_write unless the connection is read-only. */
export function execTools(deps: ExecDeps, readonly: boolean): HandwrittenTool[] {
  return readonly ? [execTool(deps, false)] : [execTool(deps, false), execTool(deps, true)];
}
