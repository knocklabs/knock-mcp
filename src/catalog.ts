/**
 * Catalog entries: what the registry filters and serves. Generated tools come
 * from src/generated/tools, built ahead of time with their overrides applied
 * (see scripts/generator/merge.ts); hand-written tools join them here.
 */
import type { BuiltTool, JSONSchema, ToolAnnotations, ToolRequest } from "./tool-types";

/**
 * Claude web and desktop drop any tool whose input schema reaches this many
 * characters, without an error. Tools at or over it are served through exec
 * mode only.
 */
export const MAX_SCHEMA_CHARS = 16_384;

export interface CatalogEntry {
  name: string;
  title: string;
  description: string;
  toolset: string;
  /** The full input schema: what tools/call validates and get_tool_schema serves. */
  inputSchema: JSONSchema;
  /** What tools/list serves: the input schema with large fields summarized. */
  listedSchema: JSONSchema;
  /** Dotted paths of the fields summarized in listedSchema. */
  summarizedFields: string[];
  annotations: ToolAnnotations;
  /** Characters in the serialized listed schema. */
  schemaChars: number;
  /** Characters in the serialized full input schema. */
  fullSchemaChars: number;
  /** Approximate tokens the tool's definition costs in tools/list. */
  tokens: number;
  /** Too large for tools mode; exec mode still serves it. */
  execOnly: boolean;
  /** Set for tools generated from an API operation: where a call goes. */
  request?: ToolRequest;
}

export function estimateTokens(entry: Pick<CatalogEntry, "name" | "description" | "listedSchema">) {
  const definition = {
    name: entry.name,
    description: entry.description,
    inputSchema: entry.listedSchema,
  };
  return Math.ceil(JSON.stringify(definition).length / 4);
}

export type SizedFields = "schemaChars" | "fullSchemaChars" | "tokens" | "execOnly";

/** Adds the sizes. */
export function sized<T extends Omit<CatalogEntry, SizedFields>>(
  entry: T,
): T & Pick<CatalogEntry, SizedFields> {
  const schemaChars = JSON.stringify(entry.listedSchema).length;
  return {
    ...entry,
    schemaChars,
    fullSchemaChars: JSON.stringify(entry.inputSchema).length,
    tokens: estimateTokens(entry),
    execOnly: schemaChars >= MAX_SCHEMA_CHARS,
  };
}

/** A built tool's catalog entry. */
export function builtEntry(tool: BuiltTool): CatalogEntry {
  return sized({
    name: tool.name,
    title: tool.title,
    description: tool.description,
    toolset: tool.toolset,
    annotations: tool.annotations,
    inputSchema: tool.fullInputSchema ?? tool.inputSchema,
    listedSchema: tool.inputSchema,
    summarizedFields: tool.summarizedFields ?? [],
    request: tool.request,
  });
}

/** A hand-written tool's catalog entry. Its schema is listed whole. */
export function handwrittenEntry(
  entry: Pick<
    CatalogEntry,
    "name" | "title" | "description" | "toolset" | "inputSchema" | "annotations"
  >,
): CatalogEntry {
  return sized({ ...entry, listedSchema: entry.inputSchema, summarizedFields: [] });
}
