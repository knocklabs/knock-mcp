/**
 * The merged tool catalog: generated definitions with their overrides applied,
 * plus the hand-written tools. Built once per isolate; each request filters it
 * by the connection's URL settings (see src/registry.ts). Doesn't import the
 * generated files itself, so the generator can use it on fresh output.
 */
import { apiOverrides } from "./overrides/api";
import type { ToolOverride } from "./overrides/helpers";
import { mapiOverrides } from "./overrides/mapi";
import { TOOLSETS, toolsetForTags } from "./overrides/toolsets";
import type { GeneratedTool, JSONSchema, KnockApi, ToolAnnotations } from "./tool-types";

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
  inputSchema: JSONSchema;
  annotations: ToolAnnotations;
  /** Characters in the serialized input schema. */
  schemaChars: number;
  /** Approximate tokens the tool's definition costs in tools/list. */
  tokens: number;
  /** Too large for tools mode; exec mode still serves it. */
  execOnly: boolean;
  /** Set for tools generated from an API operation. */
  generated?: GeneratedTool;
  /** Why the tool is never listed, if it isn't. */
  excluded?: string;
}

export const OVERRIDES: Record<KnockApi, Record<string, ToolOverride>> = {
  mapi: mapiOverrides,
  api: apiOverrides,
};

export function estimateTokens(entry: Pick<CatalogEntry, "name" | "description" | "inputSchema">) {
  const definition = {
    name: entry.name,
    description: entry.description,
    inputSchema: entry.inputSchema,
  };
  return Math.ceil(JSON.stringify(definition).length / 4);
}

function sized<T extends Omit<CatalogEntry, "schemaChars" | "tokens" | "execOnly">>(
  entry: T,
): T & Pick<CatalogEntry, "schemaChars" | "tokens" | "execOnly"> {
  const schemaChars = JSON.stringify(entry.inputSchema).length;
  return {
    ...entry,
    schemaChars,
    tokens: estimateTokens(entry),
    execOnly: schemaChars >= MAX_SCHEMA_CHARS,
  };
}

/** Applies an override to a generated tool. Pure, so the generator's docs and tests use it too. */
export function mergeTool(tool: GeneratedTool, override: ToolOverride | undefined): CatalogEntry {
  const annotations: ToolAnnotations = { ...tool.annotations, ...override?.annotations };
  const inputSchema = override?.inputSchema
    ? override.inputSchema(JSON.parse(JSON.stringify(tool.inputSchema)) as JSONSchema)
    : tool.inputSchema;

  let excluded = tool.excluded;
  if (override?.exclude) excluded ??= "Excluded by override";
  if (!excluded && !annotations.readOnlyHint && !override?.annotations) {
    excluded = "Write tool without a reviewed override";
  }

  return sized({
    name: override?.name ?? tool.name,
    title: tool.title,
    description: override?.description ?? tool.description,
    toolset: override?.toolset ?? toolsetForTags(tool.api, tool.tags),
    inputSchema,
    annotations,
    generated: tool,
    ...(excluded ? { excluded } : {}),
  });
}

/** A hand-written tool's catalog entry. */
export function handwrittenEntry(
  entry: Omit<CatalogEntry, "schemaChars" | "tokens" | "execOnly" | "generated" | "excluded">,
): CatalogEntry {
  return sized(entry);
}

/** Every generated tool, merged, in a stable order. */
export function generatedCatalog(tools: Record<KnockApi, GeneratedTool[]>): CatalogEntry[] {
  const entries: CatalogEntry[] = [];
  for (const api of ["mapi", "api"] as const) {
    const overrides = OVERRIDES[api];
    const known = new Set(tools[api].map((t) => t.name));
    for (const key of Object.keys(overrides)) {
      if (!known.has(key)) throw new Error(`Override for unknown ${api} tool ${key}`);
    }
    for (const tool of tools[api]) entries.push(mergeTool(tool, overrides[tool.name]));
  }
  checkCatalog(entries);
  return entries;
}

/** Names must be unique across both APIs once renames apply, and toolsets known. */
export function checkCatalog(entries: CatalogEntry[]): void {
  const seen = new Set<string>();
  for (const entry of entries) {
    if (entry.excluded) continue;
    if (seen.has(entry.name)) throw new Error(`Two tools are named ${entry.name}`);
    seen.add(entry.name);
    if (!TOOLSETS[entry.toolset])
      throw new Error(`${entry.name}: unknown toolset ${entry.toolset}`);
    if (entry.name.length > 55 || !/^[a-zA-Z0-9_-]+$/.test(entry.name)) {
      throw new Error(`Invalid tool name ${entry.name}`);
    }
  }
}
