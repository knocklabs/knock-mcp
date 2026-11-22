import { tools as apiTools } from "../generated/api";
import { tools as mapiTools } from "../generated/mapi";
import type { GeneratedTool } from "./types";

export type { ApiId, GeneratedTool, JsonSchema, ToolAnnotations } from "./types";
export { HANDWRITTEN_TOOL_NAMES, INPUT_SCHEMA_CHAR_LIMIT, MAX_TOOL_NAME_LENGTH } from "./rules";

/**
 * A tool the server can expose. The generator has already applied its
 * override (src/overrides/), so this is exactly what clients see.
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
