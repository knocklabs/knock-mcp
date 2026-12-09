import { createHash } from "node:crypto";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parse as parseYaml } from "yaml";

import { skills } from "../generated/skills";
import { buildMcpServer } from "../knock-mcp";
import { createMcpApiHandler } from "../mcp-handler";
import type { Props } from "../types";
import { SKILLS_EXTENSION, skillFrontmatter, type SkillEntry } from "./skills-extension";

const ENDPOINT = "https://mcp.knock.app/mcp";
const env = {
  KNOCK_CONTROL_URL: "https://control.knock.test",
  KNOCK_API_URL: "https://api.knock.test",
  CONFIRMATION_SIGNING_KEY: "0123456789abcdef0123456789abcdef",
} as unknown as Env;
const baseProps: Props = {
  authKind: "service_token",
  serviceToken: "knock_st_test",
  clientId: "c1",
};
const handler = createMcpApiHandler(buildMcpServer);

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({})),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** Sends one 2026-07-28 request and returns its JSON-RPC response. */
async function rpc(method: string, params: Record<string, unknown>, props: Props = baseProps) {
  const request = new Request(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "Mcp-Protocol-Version": "2026-07-28",
      "Mcp-Method": method,
      ...(typeof params.uri === "string" ? { "Mcp-Name": params.uri } : {}),
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method,
      params: {
        ...params,
        _meta: {
          "io.modelcontextprotocol/protocolVersion": "2026-07-28",
          "io.modelcontextprotocol/clientInfo": { name: "test", version: "1" },
          "io.modelcontextprotocol/clientCapabilities": {},
        },
      },
    }),
  });
  const ctx = { props, waitUntil: () => {}, passThroughOnException: () => {} };
  const response = await handler.fetch(request, env, ctx as unknown as ExecutionContext);
  const body = await response.text();
  const data = body
    .split("\n")
    .filter((l) => l.startsWith("data: "))
    .map((l) => JSON.parse(l.slice(6)))
    .find((message) => message.id === 1);
  return (data ?? JSON.parse(body)) as {
    result?: Record<string, any>;
    error?: { code: number; message: string };
  };
}

const sha256 = (text: string) => `sha256:${createHash("sha256").update(text).digest("hex")}`;

describe("the Skills extension", () => {
  it("is advertised with learn, and not without it", async () => {
    const withLearn = await rpc("server/discover", {});
    expect(withLearn.result?.capabilities.extensions).toMatchObject({ [SKILLS_EXTENSION]: {} });

    const without = await rpc("server/discover", {}, {
      ...baseProps,
      mcpConfig: { excludeTools: ["learn"] },
    } as Props);
    expect(without.result?.capabilities.extensions?.[SKILLS_EXTENSION]).toBeUndefined();
  });

  it("lists every topic with its frontmatter and every file's digest and size", async () => {
    const { result } = await rpc("skills/list", {});
    const entries = result?.skills as SkillEntry[];
    expect(entries.map((e) => e.uri)).toEqual(skills.map((s) => `skill://${s.name}/SKILL.md`));
    expect(result).toMatchObject({ ttlMs: 3_600_000, cacheScope: "public" });

    const workflows = entries.find((e) => e.frontmatter.name === "workflows")!;
    const skill = skills.find((s) => s.name === "workflows")!;
    expect(workflows.resources).toHaveLength(1 + Object.keys(skill.files).length);
    expect(workflows.resources[0]).toEqual({
      uri: "skill://workflows/SKILL.md",
      digest: sha256(skill.content),
      size: Buffer.byteLength(skill.content),
    });

    // What a host reads through resources/read matches the digest it was promised.
    const delay = workflows.resources.find((r) => r.uri.endsWith("/WorkflowDelayStep.json"))!;
    const read = await rpc("resources/read", { uri: delay.uri });
    expect(sha256(read.result?.contents[0].text)).toBe(delay.digest);
  });

  it("gets one skill by its SKILL.md URI, and refuses anything else", async () => {
    const { result } = await rpc("skills/get", { uri: "skill://debugging/SKILL.md" });
    expect(result?.skill).toMatchObject({
      uri: "skill://debugging/SKILL.md",
      frontmatter: { name: "debugging" },
    });
    for (const uri of ["skill://nope/SKILL.md", "skill://workflows/references/sms.md"]) {
      expect((await rpc("skills/get", { uri })).error?.code).toBe(-32602);
    }
  });

  it("names each SKILL.md resource after its skill", async () => {
    const { result } = await rpc("resources/list", {});
    const workflows = result?.resources.find(
      (r: { uri: string }) => r.uri === "skill://workflows/SKILL.md",
    );
    expect(workflows.name).toBe("workflows");
  });

  it("reads frontmatter exactly as a YAML parser does", () => {
    for (const skill of skills) {
      const block = /^---\n([\s\S]*?)\n---/.exec(skill.content)![1];
      expect(skillFrontmatter(skill.content)).toEqual(parseYaml(block));
    }
  });
});
