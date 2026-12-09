import { describe, expect, it } from "vitest";

import { DEFAULT_TOOLSETS } from "./overrides/toolsets";
import { resolveSessionConfig } from "./session-config";

const resolve = (query: string, headers: Record<string, string> = {}, readOnlyGrant = false) =>
  resolveSessionConfig(new URL(`https://mcp.knock.app/mcp${query}`), new Headers(headers), {
    readOnlyGrant,
  });

describe("resolveSessionConfig", () => {
  it("gives a bare URL the default toolsets in tools mode, with writes", () => {
    expect(resolve("")).toEqual({
      toolsets: DEFAULT_TOOLSETS,
      tools: [],
      excludeTools: [],
      readonly: false,
      mode: "tools",
      unknownToolsets: [],
      notes: [],
    });
  });

  it("reads every parameter from the URL", () => {
    expect(
      resolve(
        "?toolsets=workflows,commits&tools=get_user&exclude_tools=archive_workflow&readonly=true&mode=exec",
      ),
    ).toMatchObject({
      toolsets: ["workflows", "commits"],
      tools: ["get_user"],
      excludeTools: ["archive_workflow"],
      readonly: true,
      mode: "exec",
    });
    expect(resolve("?toolsets=all").toolsets).toBe("all");
  });

  it("reads headers, with the query string winning", () => {
    expect(resolve("", { "X-Knock-Toolsets": "users", "X-Knock-Mode": "exec" })).toMatchObject({
      toolsets: ["users"],
      mode: "exec",
    });
    expect(resolve("?toolsets=tenants", { "X-Knock-Toolsets": "users" }).toolsets).toEqual([
      "tenants",
    ]);
  });

  it("ignores unknown toolsets and reports them", () => {
    expect(resolve("?toolsets=workflows,nope")).toMatchObject({
      toolsets: ["workflows"],
      unknownToolsets: ["nope"],
    });
    const allUnknown = resolve("?toolsets=nope");
    expect(allUnknown.toolsets).toEqual(DEFAULT_TOOLSETS);
    expect(allUnknown.notes[0]).toContain("default toolsets");
  });

  it("keeps a read-only grant read-only whatever the URL says", () => {
    const config = resolve("?readonly=false", {}, true);
    expect(config.readonly).toBe(true);
    expect(config.notes.at(-1)).toContain("read-only access");
  });

  it("maps v1 tool groups to the closest v2 settings", () => {
    const codeMode = resolve("?groups=code-mode-mapi,documentation&mapi=read");
    expect(codeMode).toMatchObject({ mode: "exec", readonly: true });
    expect(codeMode.toolsets).toEqual(expect.arrayContaining(["workflows", "commits", "docs"]));
    expect(codeMode.notes[0]).toContain("v1 tool groups");

    expect(resolve("?groups=debug,manage-data")).toMatchObject({
      mode: "tools",
      readonly: false,
      toolsets: ["messages", "users", "objects", "tenants"],
      tools: ["list_environments", "get_environment"],
    });
  });

  it("prefers v2 parameters over v1 groups, and ignores unknown groups", () => {
    expect(resolve("?groups=debug&toolsets=users").toolsets).toEqual(["users"]);
    expect(resolve("?groups=nope").toolsets).toEqual(DEFAULT_TOOLSETS);
  });
});
