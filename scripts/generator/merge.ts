/**
 * Build-time merge: applies src/overrides to the spec-derived tools,
 * summarizes large fields, and produces the built tools the worker serves.
 */
import { sized, type CatalogEntry, type SizedFields } from "../../src/catalog";
import { apiOverrides, apiSchemaTransform } from "../../src/overrides/api";
import type { ToolOverride } from "../../src/overrides/helpers";
import { mapiOverrides } from "../../src/overrides/mapi";
import { TOOLSETS, toolsetForTags } from "../../src/overrides/toolsets";
import { compactSchema } from "../../src/schema-compact";
import type {
  BuiltTool,
  GeneratedTool,
  JSONSchema,
  KnockApi,
  SharedDefs,
  ToolAnnotations,
} from "../../src/tool-types";

export const OVERRIDES: Record<KnockApi, Record<string, ToolOverride>> = {
  mapi: mapiOverrides,
  api: apiOverrides,
};

/** Schema changes applied to every tool of an API, before its own override. */
export const SCHEMA_TRANSFORMS: Record<KnockApi, (schema: JSONSchema) => JSONSchema> = {
  mapi: (schema) => schema,
  api: apiSchemaTransform,
};

/** A catalog entry with what the build needs to know about where it came from. */
export interface MergedEntry extends CatalogEntry {
  source: GeneratedTool;
  /** Why the tool is never listed, if it isn't. */
  excluded?: string;
}

/** Applies an override to a raw generated tool and summarizes its schema. */
export function mergeTool(tool: GeneratedTool, override: ToolOverride | undefined): MergedEntry {
  const annotations: ToolAnnotations = { ...tool.annotations, ...override?.annotations };
  const base = SCHEMA_TRANSFORMS[tool.api](tool.inputSchema);
  const inputSchema = override?.inputSchema
    ? override.inputSchema(JSON.parse(JSON.stringify(base)) as JSONSchema)
    : base;

  let excluded = tool.excluded;
  if (override?.exclude) excluded ??= "Excluded by override";
  if (!excluded && !annotations.readOnlyHint && !override?.annotations) {
    excluded = "Write tool without a reviewed override";
  }

  const name = override?.name ?? tool.name;
  const { schema: listedSchema, summarized } = compactSchema(name, inputSchema);
  const entry: Omit<MergedEntry, SizedFields> = {
    name,
    title: tool.title,
    description: override?.description ?? tool.description,
    toolset: override?.toolset ?? toolsetForTags(tool.api, tool.tags),
    inputSchema,
    listedSchema,
    summarizedFields: summarized,
    annotations,
    request: {
      api: tool.api,
      operationId: tool.operationId,
      method: tool.method,
      path: tool.path,
      args: tool.args,
    },
    source: tool,
    ...(excluded ? { excluded } : {}),
  };
  return sized(entry);
}

/** Every raw tool, merged, in a stable order. Excluded tools included, marked. */
export function mergeAll(tools: Record<KnockApi, GeneratedTool[]>): MergedEntry[] {
  const entries: MergedEntry[] = [];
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
export function checkCatalog(entries: MergedEntry[]): void {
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

/**
 * The file the worker loads for a listed tool. A summarized tool's full
 * schema leaves its `$defs` out, adding them to `defs` to be written once.
 * Throws if two tools of one API disagree on a definition.
 */
export function toBuiltTool(entry: MergedEntry, defs: SharedDefs): BuiltTool {
  const summarized = entry.summarizedFields.length > 0;
  const { $defs, ...full } = entry.inputSchema as { $defs?: Record<string, JSONSchema> };
  const api = entry.request!.api;
  for (const [name, def] of Object.entries($defs ?? {})) {
    const existing = defs[api][name];
    if (existing && JSON.stringify(existing) !== JSON.stringify(def)) {
      throw new Error(`${entry.name}: ${api} definition ${name} differs from another tool's`);
    }
    if (summarized) defs[api][name] = def;
  }
  return {
    name: entry.name,
    title: entry.title,
    description: entry.description,
    toolset: entry.toolset,
    annotations: entry.annotations,
    inputSchema: entry.listedSchema,
    ...(summarized
      ? {
          summarizedFields: entry.summarizedFields,
          fullInputSchema: full,
          ...($defs ? { definitions: Object.keys($defs).sort() } : {}),
        }
      : {}),
    request: entry.request!,
  };
}
