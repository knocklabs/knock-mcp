import { DEFAULT_TOOLSETS, TOOLSETS, TOOLSET_KEYS } from "./overrides/toolsets";
import type { Props } from "./types";

export type ToolMode = "tools" | "exec";

/**
 * Raw connection settings from the MCP URL (or `X-Knock-*` headers).
 * Parsed per request and carried in props; resolved once when a session starts.
 */
export interface UrlConfig {
  toolsets?: string[];
  tools?: string[];
  excludeTools?: string[];
  readonly?: boolean;
  mode?: ToolMode;
  /** Exec mode: exec_read + exec_write instead of one exec tool. */
  splitWrites?: boolean;
  /** v1 tool groups (`groups=debug,documentation`), used only when no v2 setting is present. */
  groups?: string[];
  /** v1 Management API access (`mapi=read`) for the code-mode group. */
  mapi?: string;
  /** Values that didn't parse, reported back in the server instructions. */
  invalid?: string[];
}

/** What a session actually gets. */
export interface SessionConfig {
  toolsets: string[];
  tools: string[];
  excludeTools: string[];
  readonly: boolean;
  mode: ToolMode;
  /** Exec mode: exec_read + exec_write (writes behind their own tool) instead of one exec tool. */
  splitWrites: boolean;
  /** Tools kept even under `readonly` (only v1 groups and a read-only consent grant set this). */
  keepEvenIfReadonly: string[];
  /**
   * Toolsets whose tools that change data are hidden even when `readonly` is
   * false: v1 groups whose v2 toolsets hold writes v1 didn't offer.
   */
  readonlyToolsets?: string[];
  /** The consent grant is read-only, so `readonly` holds whatever the URL says. */
  readOnlyGrant: boolean;
  source: "url" | "v1_groups" | "default";
  warnings: string[];
}

const PARAMS = {
  toolsets: { query: "toolsets", header: "x-knock-toolsets" },
  tools: { query: "tools", header: "x-knock-tools" },
  excludeTools: { query: "exclude_tools", header: "x-knock-exclude-tools" },
  readonly: { query: "readonly", header: "x-knock-readonly" },
  mode: { query: "mode", header: "x-knock-mode" },
  splitWrites: { query: "split_writes", header: "x-knock-split-writes" },
} as const;

function splitList(value: string): string[] {
  return [
    ...new Set(
      value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ];
}

/** Reads connection settings from the request. The query string wins over headers. */
export function parseUrlConfig(request: Request): UrlConfig {
  const url = new URL(request.url);
  const read = (key: keyof typeof PARAMS): string | null =>
    url.searchParams.get(PARAMS[key].query) ?? request.headers.get(PARAMS[key].header);

  const config: UrlConfig = {};
  const invalid: string[] = [];

  const toolsets = read("toolsets");
  if (toolsets !== null) config.toolsets = splitList(toolsets);
  const tools = read("tools");
  if (tools !== null) config.tools = splitList(tools);
  const excludeTools = read("excludeTools");
  if (excludeTools !== null) config.excludeTools = splitList(excludeTools);

  const flag = (key: "readonly" | "splitWrites") => {
    const value = read(key);
    if (value === null) return;
    const normalized = value.trim().toLowerCase();
    if (["true", "1", ""].includes(normalized)) config[key] = true;
    else if (["false", "0"].includes(normalized)) config[key] = false;
    else invalid.push(`${PARAMS[key].query}=${value}`);
  };
  flag("readonly");
  flag("splitWrites");

  const mode = read("mode");
  if (mode !== null) {
    const normalized = mode.trim().toLowerCase();
    if (normalized === "tools" || normalized === "exec") config.mode = normalized;
    else invalid.push(`mode=${mode}`);
  }

  // v1 syntax, query string only: `groups` may repeat.
  const groups = url.searchParams.getAll("groups");
  if (groups.length) config.groups = splitList(groups.join(","));
  const mapi = url.searchParams.get("mapi");
  if (mapi !== null) config.mapi = mapi;

  if (invalid.length) config.invalid = invalid;
  return config;
}

function hasSettings(config: UrlConfig | undefined): boolean {
  if (!config) return false;
  return (
    config.toolsets !== undefined ||
    config.tools !== undefined ||
    config.excludeTools !== undefined ||
    config.readonly !== undefined ||
    config.mode !== undefined ||
    config.splitWrites !== undefined
  );
}

const MAPI_TOOLSETS = TOOLSETS.filter((t) => t.source === "mapi").map((t) => t.key);

/** v1 tool groups → v2 toolsets (see "Existing OAuth grants" in the v2 plan). */
const V1_GROUP_TOOLSETS: Record<string, string[]> = {
  "code-mode-mapi": MAPI_TOOLSETS,
  "knock-agent": ["agent"],
  "manage-resources": ["workflows", "goals", "content", "guides", "channels", "version_control"],
  commits: ["version_control"],
  debug: ["version_control", "messages"],
  "manage-data": ["recipients"],
  documentation: ["docs"],
};
const V1_WRITE_GROUPS = ["manage-resources", "commits", "manage-data"];

/**
 * v1 picked tools with `groups` (and `mapi=read` for read-only code mode) in
 * the MCP URL. When no v2 setting is present, keep honouring them: code mode
 * maps to exec mode, the closest match to search_mapi / execute_mapi_*.
 */
function configFromV1Groups(groups: string[], mapi: string | undefined): SessionConfig {
  const known = groups.filter((group) => group in V1_GROUP_TOOLSETS);
  const toolsets = [...new Set(known.flatMap((group) => V1_GROUP_TOOLSETS[group]))];
  const codeMode = known.includes("code-mode-mapi");
  const writeGroups = known.some((group) => V1_WRITE_GROUPS.includes(group));
  // v1 code mode was read_write unless the URL said mapi=read.
  const readonly = codeMode ? mapi === "read" && !writeGroups : !writeGroups;
  // Only what v1 let change data stays writable: the write groups' own toolsets, and the
  // Management API toolsets when code mode was read_write. The other groups' v2 toolsets
  // (debug's messages and version_control, for example) carry writes v1 never offered, so
  // they stay read-only even when readonly is false. The Knock agent's tools are kept by
  // keepEvenIfReadonly.
  const writableToolsets = new Set([
    ...known
      .filter((group) => V1_WRITE_GROUPS.includes(group))
      .flatMap((group) => V1_GROUP_TOOLSETS[group]),
    ...(codeMode && mapi !== "read" ? MAPI_TOOLSETS : []),
  ]);
  const readonlyToolsets = readonly ? [] : toolsets.filter((key) => !writableToolsets.has(key));

  return {
    toolsets,
    tools: [],
    excludeTools: [],
    readonly,
    ...(readonlyToolsets.length ? { readonlyToolsets } : {}),
    mode: codeMode ? "exec" : "tools",
    // v1 code mode had separate read and write tools (execute_mapi_read / _write).
    splitWrites: codeMode,
    // In v1 the Knock agent could write (and answer analytics) even when the Management API was read-only.
    keepEvenIfReadonly: known.includes("knock-agent")
      ? ["start_agent_session", "analytics_query", "get_agent_session", "stop_agent_session"]
      : [],
    readOnlyGrant: false,
    source: "v1_groups",
    warnings: [],
  };
}

/**
 * Control runs the Knock agent in Ask mode for a read-only consent grant, so a
 * run can't change anything and these stay. analytics_query doesn't: its
 * skills need the bash tool that Ask mode leaves out.
 */
const READ_ONLY_GRANT_AGENT_TOOLS = [
  "start_agent_session",
  "get_agent_session",
  "stop_agent_session",
];

/**
 * Resolves a session's tool settings from its URL config, falling back to v1
 * groups or the defaults. A read-only consent grant then hides tools that
 * change data, whatever the URL says; control refuses those calls anyway.
 */
export function resolveSessionConfig(
  props: Pick<Props, "mcpConfig" | "readOnlyTools">,
): SessionConfig {
  const config = configFromUrl(props.mcpConfig);
  if (!props.readOnlyTools) return config;
  return {
    ...config,
    readonly: true,
    keepEvenIfReadonly: READ_ONLY_GRANT_AGENT_TOOLS,
    readOnlyGrant: true,
  };
}

function configFromUrl(url: UrlConfig | undefined): SessionConfig {
  const warnings = (url?.invalid ?? []).map((value) => `Ignored ${value}: not a valid value`);

  if (!hasSettings(url) && url?.groups?.length) {
    const fromGroups = configFromV1Groups(url.groups, url.mapi);
    if (fromGroups.toolsets.length) return { ...fromGroups, warnings };
  }

  // A URL that names tools or toolsets narrows the list: `tools=` alone means just
  // those tools. Every session lists its tools (tools mode) unless it sets mode=exec;
  // split_writes on its own asks for exec too, since it only means anything there.
  let toolsets = url?.toolsets ?? (url?.tools !== undefined ? [] : DEFAULT_TOOLSETS);
  if (toolsets.includes("all")) toolsets = [...TOOLSET_KEYS];
  const unknown = toolsets.filter((key) => !TOOLSET_KEYS.has(key));
  if (unknown.length) warnings.push(`Ignored unknown toolsets: ${unknown.join(", ")}`);
  const mode = url?.mode ?? (url?.splitWrites ? "exec" : "tools");
  if (url?.splitWrites && mode !== "exec") {
    warnings.push("Ignored split_writes: it only applies in exec mode");
  }

  return {
    toolsets: toolsets.filter((key) => TOOLSET_KEYS.has(key)),
    tools: url?.tools ?? [],
    excludeTools: url?.excludeTools ?? [],
    // v1's mapi=read asked for read-only access even without groups (v1 then used its default
    // groups); keep a URL that still carries it read-only unless it sets readonly itself.
    readonly: url?.readonly ?? url?.mapi === "read",
    mode,
    splitWrites: mode === "exec" && (url?.splitWrites ?? false),
    keepEvenIfReadonly: [],
    readOnlyGrant: false,
    source: hasSettings(url) ? "url" : "default",
    warnings,
  };
}

export interface SelectableTool {
  name: string;
  toolset: string;
  annotations: { readOnlyHint: boolean };
}

/**
 * Applies a session's settings to a tool list: `toolsets` plus `tools`,
 * minus `exclude_tools`, then the read-only filter. Unknown names in `tools`
 * and `exclude_tools` come back as warnings.
 */
export function selectTools<T extends SelectableTool>(
  all: T[],
  config: SessionConfig,
): { tools: T[]; warnings: string[] } {
  const names = new Set(all.map((t) => t.name));
  const warnings: string[] = [];
  const unknownTools = config.tools.filter((name) => !names.has(name));
  if (unknownTools.length) warnings.push(`Ignored unknown tools: ${unknownTools.join(", ")}`);
  const unknownExcluded = config.excludeTools.filter((name) => !names.has(name));
  if (unknownExcluded.length)
    warnings.push(`Ignored unknown exclude_tools: ${unknownExcluded.join(", ")}`);

  const toolsets = new Set(config.toolsets);
  const extra = new Set(config.tools);
  const excluded = new Set(config.excludeTools);
  const keep = new Set(config.keepEvenIfReadonly);
  const readonlyToolsets = new Set(config.readonlyToolsets ?? []);

  const tools = all.filter((tool) => {
    if (excluded.has(tool.name)) return false;
    if (!toolsets.has(tool.toolset) && !extra.has(tool.name)) return false;
    const readonly = config.readonly || readonlyToolsets.has(tool.toolset);
    if (readonly && !tool.annotations.readOnlyHint && !keep.has(tool.name)) return false;
    return true;
  });
  return { tools, warnings };
}
