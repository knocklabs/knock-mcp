import { tools as apiTools } from "../generated/api";
import { sharedDefs } from "../generated/defs";
import { tools as mapiTools } from "../generated/mapi";
import type { GeneratedTool, JsonSchema, SharedDefs } from "./types";

export type { ApiId, GeneratedTool, JsonSchema, SharedDefs, ToolAnnotations } from "./types";
export { HANDWRITTEN_TOOL_NAMES, INPUT_SCHEMA_CHAR_LIMIT, MAX_TOOL_NAME_LENGTH } from "./rules";
export { SCHEMA_LOOKUP_TOOL } from "./summarize";

/**
 * A tool the server can expose. The generator has already applied its
 * override (src/overrides/) and summarized large fields, so `inputSchema` is
 * exactly what clients see; fullInputSchema() gives the schema calls are
 * checked against.
 */
export type RegisteredTool = GeneratedTool;

export interface Registry {
  tools: RegisteredTool[];
  byName: Map<string, RegisteredTool>;
}

/** Indexes tools by name. The generator guarantees names are unique. */
export function createRegistry(tools: RegisteredTool[]): Registry {
  const sorted = [...tools].sort((a, b) => a.name.localeCompare(b.name));
  return { tools: sorted, byName: new Map(sorted.map((t) => [t.name, t])) };
}

let defaultRegistry: Registry | undefined;

/** The generated tools from src/generated, indexed once per isolate. */
export function getRegistry(): Registry {
  defaultRegistry ??= createRegistry([...mapiTools, ...apiTools]);
  return defaultRegistry;
}

const fullSchemas = new WeakMap<RegisteredTool, JsonSchema>();

/**
 * The schema a tool's arguments are checked against, and that get_tool_schema
 * and exec serve: the listed schema, unless large fields were summarized, in
 * which case the full one with its shared definitions put back.
 */
export function fullInputSchema(tool: RegisteredTool, defs: SharedDefs = sharedDefs): JsonSchema {
  if (!tool.fullInputSchema) return tool.inputSchema;
  let schema = fullSchemas.get(tool);
  if (!schema) {
    if (tool.definitions?.length) {
      const shared = defs[tool.api];
      const $defs: Record<string, JsonSchema> = {};
      for (const name of tool.definitions) {
        if (!shared[name]) throw new Error(`${tool.name}: missing shared definition ${name}`);
        $defs[name] = shared[name];
      }
      schema = { ...tool.fullInputSchema, $defs };
    } else {
      schema = tool.fullInputSchema;
    }
    fullSchemas.set(tool, schema);
  }
  return schema;
}
