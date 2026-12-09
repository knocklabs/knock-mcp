import { TOOLSETS } from "./overrides/toolsets";

/**
 * Which tools a connection sees, from its MCP URL (or matching headers).
 * There is no tool-selection screen: AuthKit's consent says what a client may
 * do, the user's Knock role limits every call, and the URL only narrows what
 * the agent is shown.
 *
 *   https://mcp.knock.app/mcp                                         every tool
 *   https://mcp.knock.app/mcp?toolsets=workflows,commits&readonly=true
 *   https://mcp.knock.app/mcp?mode=exec                               every tool, through exec
 *
 * Every tool is listed by default: clients that run tools from code (code
 * mode, now the default in Claude's harness) search the list rather than
 * load it into context, and the summarized schemas keep the whole list near
 * 70K tokens for clients that do load it.
 */
export interface SessionConfig {
  /** Toolset keys, or every toolset. */
  toolsets: string[] | "all";
  /** Tool names added on top of the toolsets. */
  tools: string[];
  /** Tool names removed last. */
  excludeTools: string[];
  /** Only tools with readOnlyHint. */
  readonly: boolean;
  mode: "tools" | "exec";
  /** Toolset keys in the URL that don't exist, reported in the server instructions. */
  unknownToolsets: string[];
  /** Notes for the server instructions, such as how a v1 URL was read. */
  notes: string[];
}

const PARAMS = {
  toolsets: "X-Knock-Toolsets",
  tools: "X-Knock-Tools",
  exclude_tools: "X-Knock-Exclude-Tools",
  readonly: "X-Knock-Readonly",
  mode: "X-Knock-Mode",
} as const;

type Param = keyof typeof PARAMS;

/** The query string wins over the header when both are set. */
function read(url: URL, headers: Headers, param: Param): string | undefined {
  const fromQuery = url.searchParams.getAll(param);
  if (fromQuery.length) return fromQuery.join(",");
  return headers.get(PARAMS[param]) ?? undefined;
}

function list(value: string | undefined): string[] {
  return [
    ...new Set(
      (value ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

function bool(value: string | undefined): boolean {
  return ["1", "true", "yes"].includes((value ?? "").trim().toLowerCase());
}

/**
 * v1 URLs chose tool groups with `groups=` and code-mode access with `mapi=`.
 * A URL that uses them and none of the v2 parameters gets the closest v2
 * match. Code mode maps to exec mode, the closest thing to `search_mapi` and
 * `execute_mapi_*`, and keeps such connections inside the token budget.
 */
const LEGACY_GROUPS: Record<string, { toolsets?: string[]; tools?: string[]; exec?: boolean }> = {
  "code-mode-mapi": {
    toolsets: [
      "workflows",
      "goals",
      "reusable_requests",
      "broadcasts",
      "audiences",
      "guides",
      "templates",
      "commits",
      "channels",
      "data_sources",
      "preference_settings",
      "account",
    ],
    exec: true,
  },
  "knock-agent": { toolsets: ["agent"] },
  "manage-resources": { toolsets: ["workflows", "templates", "guides", "channels", "commits"] },
  commits: { toolsets: ["commits"] },
  debug: { toolsets: ["messages"], tools: ["list_environments", "get_environment"] },
  "manage-data": { toolsets: ["users", "objects", "tenants"] },
  documentation: { toolsets: ["docs"] },
};

function legacyConfig(url: URL): SessionConfig | undefined {
  const groups = list(url.searchParams.getAll("groups").join(",")).filter((g) => LEGACY_GROUPS[g]);
  if (!groups.length) return undefined;
  const toolsets = new Set<string>();
  const tools = new Set<string>();
  let exec = false;
  for (const group of groups) {
    const mapped = LEGACY_GROUPS[group];
    mapped.toolsets?.forEach((t) => toolsets.add(t));
    mapped.tools?.forEach((t) => tools.add(t));
    exec ||= mapped.exec === true;
  }
  const readonly = groups.includes("code-mode-mapi") && url.searchParams.get("mapi") === "read";
  return {
    toolsets: [...toolsets],
    tools: [...tools],
    excludeTools: [],
    readonly,
    mode: exec ? "exec" : "tools",
    unknownToolsets: [],
    notes: [
      `This connection's URL uses v1 tool groups (${groups.join(", ")}), mapped to the closest v2 toolsets. Replace groups= with toolsets= to choose tools directly.`,
    ],
  };
}

/**
 * Reads a request's tool settings. `readOnlyGrant` comes from the consent the
 * user gave on AuthKit: a read-only grant keeps the connection read-only
 * whatever the URL says.
 */
export function resolveSessionConfig(
  url: URL,
  headers: Headers,
  { readOnlyGrant = false }: { readOnlyGrant?: boolean } = {},
): SessionConfig {
  const anyV2 = (Object.keys(PARAMS) as Param[]).some(
    (param) => read(url, headers, param) !== undefined,
  );
  const legacy = anyV2 ? undefined : legacyConfig(url);
  const notes: string[] = [];

  let config: SessionConfig;
  if (legacy) {
    config = legacy;
  } else {
    const requested = list(read(url, headers, "toolsets"));
    const all = requested.includes("all");
    const known = requested.filter((key) => TOOLSETS[key]);
    const unknownToolsets = requested.filter((key) => key !== "all" && !TOOLSETS[key]);
    const mode = read(url, headers, "mode")?.trim().toLowerCase() === "exec" ? "exec" : "tools";
    config = {
      toolsets: !all && known.length ? known : "all",
      tools: list(read(url, headers, "tools")),
      excludeTools: list(read(url, headers, "exclude_tools")),
      readonly: bool(read(url, headers, "readonly")),
      mode,
      unknownToolsets,
      notes,
    };
    if (requested.length && !all && !known.length) {
      notes.push("None of the requested toolsets exist, so this connection has every toolset.");
    }
  }

  if (readOnlyGrant && !config.readonly) {
    config.readonly = true;
    config.notes.push(
      "The user granted this client read-only access, so only read-only tools are available.",
    );
  }
  return config;
}
