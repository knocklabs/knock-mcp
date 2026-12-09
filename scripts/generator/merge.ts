/**
 * Build-time merge: applies src/overrides to the raw generated tools,
 * summarizes large fields, and produces the built tools the worker serves.
 * Runs offline, from the committed raw tools, so editing an override never
 * pulls in a spec change.
 */
import { sized, type CatalogEntry, type SizedFields } from "../../src/catalog";
import { apiOverrides } from "../../src/overrides/api";
import type { ToolOverride } from "../../src/overrides/helpers";
import { mapiOverrides } from "../../src/overrides/mapi";
import { TOOLSETS, toolsetForTags } from "../../src/overrides/toolsets";
import { compactSchema } from "../../src/schema-compact";
import type {
  BuiltTool,
  GeneratedTool,
  JSONSchema,
  KnockApi,
  ToolAnnotations,
} from "../../src/tool-types";

export const OVERRIDES: Record<KnockApi, Record<string, ToolOverride>> = {
  mapi: mapiOverrides,
  api: apiOverrides,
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
  const inputSchema = override?.inputSchema
    ? override.inputSchema(JSON.parse(JSON.stringify(tool.inputSchema)) as JSONSchema)
    : tool.inputSchema;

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

/** The file the worker loads for a listed tool. */
export function toBuiltTool(entry: MergedEntry): BuiltTool {
  const summarized = entry.summarizedFields.length > 0;
  return {
    name: entry.name,
    title: entry.title,
    description: entry.description,
    toolset: entry.toolset,
    annotations: entry.annotations,
    inputSchema: entry.listedSchema,
    ...(summarized
      ? { summarizedFields: entry.summarizedFields, fullInputSchema: entry.inputSchema }
      : {}),
    request: entry.request!,
  };
}
