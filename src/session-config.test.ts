import { describe, expect, it } from "vitest";

import { DEFAULT_TOOLSETS, TOOLSETS } from "./overrides/toolsets";
import {
  parseUrlConfig,
  resolveSessionConfig,
  selectTools,
  type SessionConfig,
} from "./session-config";

const request = (query: string, headers: Record<string, string> = {}) =>
  new Request(`https://mcp.knock.app/mcp${query}`, { headers });

describe("parseUrlConfig", () => {
  it("returns nothing for a bare URL", () => {
    expect(parseUrlConfig(request(""))).toEqual({});
  });

  it("reads every parameter from the query string", () => {
    expect(
      parseUrlConfig(
        request(
          "?toolsets=workflows,%20version_control&tools=get_user&exclude_tools=delete_branch&readonly=true&mode=exec",
        ),
      ),
    ).toEqual({
      toolsets: ["workflows", "version_control"],
      tools: ["get_user"],
      excludeTools: ["delete_branch"],
      readonly: true,
      mode: "exec",
    });
  });

  it("reads headers, with the query string winning on conflict", () => {
    expect(
      parseUrlConfig(
        request("?mode=tools", {
          "X-Knock-Toolsets": "recipients",
          "X-Knock-Mode": "exec",
          "X-Knock-Readonly": "0",
        }),
      ),
    ).toEqual({ toolsets: ["recipients"], mode: "tools", readonly: false });
  });

  it("treats a bare readonly flag as true and reports values it can't parse", () => {
    expect(parseUrlConfig(request("?readonly"))).toEqual({ readonly: true });
    expect(parseUrlConfig(request("?readonly=maybe&mode=fast"))).toEqual({
      invalid: ["readonly=maybe", "mode=fast"],
    });
  });
});

describe("parseUrlConfig split_writes", () => {
  it("reads split_writes from the query string or header", () => {
    expect(parseUrlConfig(new Request("https://mcp.test/mcp?split_writes=true")).splitWrites).toBe(
      true,
    );
    expect(
      parseUrlConfig(
        new Request("https://mcp.test/mcp", { headers: { "x-knock-split-writes": "0" } }),
      ).splitWrites,
    ).toBe(false);
    expect(parseUrlConfig(new Request("https://mcp.test/mcp?split_writes=maybe")).invalid).toEqual([
      "split_writes=maybe",
    ]);
  });
});

describe("resolveSessionConfig", () => {
  it("defaults to every toolset listed in tools mode with writes on", () => {
    expect(resolveSessionConfig({})).toMatchObject({
      toolsets: DEFAULT_TOOLSETS,
      readonly: false,
      mode: "tools",
      source: "default",
      warnings: [],
    });
  });

  it("lists tools individually unless the URL sets mode=exec", () => {
    expect(resolveSessionConfig({ mcpConfig: { toolsets: ["workflows"] } })).toMatchObject({
      toolsets: ["workflows"],
      mode: "tools",
    });
    expect(resolveSessionConfig({ mcpConfig: { tools: ["get_user"] } })).toMatchObject({
      toolsets: [],
      tools: ["get_user"],
      mode: "tools",
    });
    expect(
      resolveSessionConfig({ mcpConfig: { toolsets: ["workflows"], mode: "exec" } }).mode,
    ).toBe("exec");
    expect(resolveSessionConfig({ mcpConfig: { mode: "exec" } })).toMatchObject({
      toolsets: DEFAULT_TOOLSETS,
      mode: "exec",
    });
    expect(resolveSessionConfig({ mcpConfig: { readonly: true } }).mode).toBe("tools");
  });

  it("splits exec into read and write tools only when asked, and only in exec mode", () => {
    expect(resolveSessionConfig({}).splitWrites).toBe(false);
    // split_writes on its own asks for exec mode, the only place it means anything.
    expect(resolveSessionConfig({ mcpConfig: { splitWrites: true } })).toMatchObject({
      mode: "exec",
      splitWrites: true,
    });
    const tools = resolveSessionConfig({
      mcpConfig: { toolsets: ["workflows"], mode: "tools", splitWrites: true },
    });
    expect(tools.splitWrites).toBe(false);
    expect(tools.warnings).toContain("Ignored split_writes: it only applies in exec mode");
    expect(resolveSessionConfig({ mcpConfig: { groups: ["code-mode-mapi"] } }).splitWrites).toBe(
      true,
    );
  });

  it("expands all and drops unknown toolsets with a warning", () => {
    const all = resolveSessionConfig({ mcpConfig: { toolsets: ["all"] } });
    expect(all.toolsets).toHaveLength(TOOLSETS.length);

    const unknown = resolveSessionConfig({ mcpConfig: { toolsets: ["workflows", "nope"] } });
    expect(unknown.toolsets).toEqual(["workflows"]);
    expect(unknown.warnings).toEqual(["Ignored unknown toolsets: nope"]);
  });

  it("passes invalid values through as warnings", () => {
    expect(resolveSessionConfig({ mcpConfig: { invalid: ["mode=fast"] } }).warnings).toEqual([
      "Ignored mode=fast: not a valid value",
    ]);
  });

  it("maps v1 code-mode groups onto exec mode when no v2 setting is present", () => {
    const config = resolveSessionConfig({
      mcpConfig: {
        groups: ["code-mode-mapi", "knock-agent", "debug", "documentation"],
        mapi: "read",
      },
    });
    expect(config).toMatchObject({
      mode: "exec",
      readonly: true,
      source: "v1_groups",
      keepEvenIfReadonly: [
        "start_agent_session",
        "analytics_query",
        "get_agent_session",
        "stop_agent_session",
      ],
    });
    expect(config.toolsets).toEqual(
      expect.arrayContaining(["workflows", "account", "agent", "messages", "docs"]),
    );
    expect(config.toolsets).not.toContain("recipients");
  });

  it("treats v1 code mode without mapi=read as read and write", () => {
    expect(resolveSessionConfig({ mcpConfig: { groups: ["code-mode-mapi"] } })).toMatchObject({
      readonly: false,
      mode: "exec",
    });
  });

  it("maps v1 toolkit groups onto tools mode", () => {
    expect(
      resolveSessionConfig({ mcpConfig: { groups: ["manage-data", "documentation"] } }),
    ).toMatchObject({
      toolsets: ["recipients", "docs"],
      readonly: false,
      mode: "tools",
    });
  });

  it("keeps v1 read-only code mode read-only outside a write group's own toolsets", () => {
    const config = resolveSessionConfig({
      mcpConfig: { groups: ["code-mode-mapi", "manage-data"], mapi: "read" },
    });
    expect(config.readonly).toBe(false);
    expect(config.readonlyToolsets).toContain("workflows");
    expect(config.readonlyToolsets).not.toContain("recipients");
    const tool = (name: string, toolset: string, readOnlyHint: boolean) => ({
      name,
      toolset,
      annotations: { readOnlyHint },
    });
    const { tools } = selectTools(
      [
        tool("upsert_workflow", "workflows", false),
        tool("get_workflow", "workflows", true),
        tool("set_user", "recipients", false),
      ],
      config,
    );
    expect(tools.map((t) => t.name)).toEqual(["get_workflow", "set_user"]);
  });

  it("keeps the toolsets of v1 groups that didn't write read-only beside a write group", () => {
    const tool = (name: string, toolset: string, readOnlyHint: boolean) => ({
      name,
      toolset,
      annotations: { readOnlyHint },
    });
    const all = [
      tool("mark_message_read", "messages", false),
      tool("list_messages", "messages", true),
      tool("commit_all_changes", "version_control", false),
      tool("set_user", "recipients", false),
      tool("upsert_workflow", "workflows", false),
      tool("start_agent_session", "agent", false),
    ];

    // v1 debug only read messages and environments; manage-data wrote recipients.
    const toolkit = resolveSessionConfig({ mcpConfig: { groups: ["debug", "manage-data"] } });
    expect(toolkit.readonly).toBe(false);
    expect(selectTools(all, toolkit).tools.map((t) => t.name)).toEqual([
      "list_messages",
      "set_user",
    ]);

    // v1's default groups: read_write code mode covered the Management API, not the public API.
    const defaults = resolveSessionConfig({
      mcpConfig: { groups: ["code-mode-mapi", "knock-agent", "debug", "documentation"] },
    });
    expect(selectTools(all, defaults).tools.map((t) => t.name)).toEqual([
      "list_messages",
      "commit_all_changes",
      "upsert_workflow",
      "start_agent_session",
    ]);
  });

  it("lets any v2 parameter replace v1 groups", () => {
    expect(
      resolveSessionConfig({ mcpConfig: { groups: ["code-mode-mapi"], readonly: true } }),
    ).toMatchObject({ source: "url", toolsets: DEFAULT_TOOLSETS, mode: "tools", readonly: true });
  });

  it("keeps v1 mapi=read read-only when the URL names no known group", () => {
    expect(resolveSessionConfig({ mcpConfig: { mapi: "read" } })).toMatchObject({
      toolsets: DEFAULT_TOOLSETS,
      readonly: true,
    });
    expect(resolveSessionConfig({ mcpConfig: { groups: ["nope"], mapi: "read" } }).readonly).toBe(
      true,
    );
    // An explicit readonly still wins, and mapi=read_write changes nothing.
    expect(resolveSessionConfig({ mcpConfig: { mapi: "read", readonly: false } }).readonly).toBe(
      false,
    );
    expect(resolveSessionConfig({ mcpConfig: { mapi: "read_write" } }).readonly).toBe(false);
  });

  it("falls back to the defaults when no v1 group is known", () => {
    expect(resolveSessionConfig({ mcpConfig: { groups: ["nope"] } })).toMatchObject({
      source: "default",
      toolsets: DEFAULT_TOOLSETS,
    });
  });

  it("makes a read-only grant's session read-only, whatever the URL says", () => {
    for (const mcpConfig of [{}, { readonly: false }, { groups: ["manage-resources"] }]) {
      expect(resolveSessionConfig({ mcpConfig, readOnlyTools: true })).toMatchObject({
        readonly: true,
        readOnlyGrant: true,
        keepEvenIfReadonly: ["start_agent_session", "get_agent_session", "stop_agent_session"],
      });
    }
    expect(resolveSessionConfig({}).readOnlyGrant).toBe(false);
  });
});

describe("selectTools", () => {
  const tools = [
    { name: "list_workflows", toolset: "workflows", annotations: { readOnlyHint: true } },
    { name: "upsert_workflow", toolset: "workflows", annotations: { readOnlyHint: false } },
    { name: "get_user", toolset: "recipients", annotations: { readOnlyHint: true } },
    { name: "start_agent_session", toolset: "agent", annotations: { readOnlyHint: false } },
  ];
  const config = (overrides: Partial<SessionConfig>): SessionConfig => ({
    toolsets: ["workflows"],
    tools: [],
    excludeTools: [],
    readonly: false,
    splitWrites: false,
    mode: "tools",
    keepEvenIfReadonly: [],
    readOnlyGrant: false,
    source: "url",
    warnings: [],
    ...overrides,
  });
  const names = (c: SessionConfig) => selectTools(tools, c).tools.map((t) => t.name);

  it("selects toolsets plus named tools, minus exclusions", () => {
    expect(names(config({ tools: ["get_user"], excludeTools: ["upsert_workflow"] }))).toEqual([
      "list_workflows",
      "get_user",
    ]);
  });

  it("hides write tools under readonly, even when named, unless kept", () => {
    expect(names(config({ readonly: true, tools: ["upsert_workflow"] }))).toEqual([
      "list_workflows",
    ]);
    expect(
      names(
        config({
          readonly: true,
          toolsets: ["agent"],
          keepEvenIfReadonly: ["start_agent_session"],
        }),
      ),
    ).toEqual(["start_agent_session"]);
  });

  it("warns about unknown tool names", () => {
    expect(
      selectTools(tools, config({ tools: ["nope"], excludeTools: ["gone"] })).warnings,
    ).toEqual(["Ignored unknown tools: nope", "Ignored unknown exclude_tools: gone"]);
  });
});
