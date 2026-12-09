import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GeneratedTool } from "../tool-types";
import type { Props } from "../types";
import { clearPublicApiKeyCache } from "./api-keys";
import { appendQuery, buildBody, buildPath, executeGeneratedTool } from "./executor";

const tool = (extra: Partial<GeneratedTool>): GeneratedTool => ({
  api: "mapi",
  name: "t",
  operationId: "t",
  method: "GET",
  path: "/v1/things/{key}",
  title: "t",
  description: "",
  tags: [],
  inputSchema: { type: "object" },
  args: { path: ["key"], query: [] },
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  ...extra,
});

describe("buildPath", () => {
  it("encodes each path argument", () => {
    expect(buildPath(tool({}), { key: "a/b c" })).toBe("/v1/things/a%2Fb%20c");
  });

  it("refuses a missing path argument", () => {
    expect(() => buildPath(tool({}), {})).toThrow("Missing required argument key");
  });
});

describe("appendQuery", () => {
  const query = (key: string, value: unknown) => {
    const params = new URLSearchParams();
    appendQuery(params, key, value);
    return decodeURIComponent(params.toString());
  };

  it("writes arrays and objects the way Knock's SDKs do", () => {
    expect(query("limit", 5)).toBe("limit=5");
    expect(query("status", ["sent", "seen"])).toBe("status[]=sent&status[]=seen");
    expect(query("recipients[]", ["a"])).toBe("recipients[]=a");
    expect(query("recipient", { id: "u", collection: "c" })).toBe(
      "recipient[id]=u&recipient[collection]=c",
    );
    expect(query("objects", [{ id: "1" }])).toBe("objects[0][id]=1");
    expect(query("x", undefined)).toBe("");
  });
});

describe("buildBody", () => {
  it("picks flat fields and passes a nested body through", () => {
    const flat = tool({
      args: { path: [], query: [], body: { mode: "flat", fields: ["a", "b"] } },
    });
    expect(buildBody(flat, { a: 1, c: 3, key: "k" })).toEqual({ a: 1 });
    const nested = tool({ args: { path: [], query: [], body: { mode: "nested" } } });
    expect(buildBody(nested, { body: { name: "x" } })).toEqual({ name: "x" });
    expect(buildBody(tool({}), { a: 1 })).toBeUndefined();
  });
});

describe("executeGeneratedTool", () => {
  const env = {
    KNOCK_CONTROL_URL: "https://control.knock.test",
    KNOCK_API_URL: "https://api.knock.test",
  } as never;
  const props: Props = { authKind: "service_token", serviceToken: "knock_st_x", clientId: "c" };
  let keys: string[];
  let calls: { url: string; auth: string | null }[];
  let publicStatus: number[];

  beforeEach(() => {
    clearPublicApiKeyCache();
    keys = ["sk_1", "sk_2"];
    calls = [];
    publicStatus = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: URL | string, init: RequestInit = {}) => {
        const url = String(input);
        calls.push({ url, auth: new Headers(init.headers).get("Authorization") });
        if (url.includes("/api_keys/exchange")) return Response.json({ api_key: keys.shift() });
        return new Response(JSON.stringify({ ok: true }), {
          status: publicStatus.shift() ?? 200,
          headers: { "Content-Type": "application/json" },
        });
      }),
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  const publicTool = tool({ api: "api", path: "/v1/users/{key}" });

  it("reuses an exchanged key for the same caller and environment", async () => {
    await executeGeneratedTool(publicTool, { key: "u1" }, { env, props });
    await executeGeneratedTool(publicTool, { key: "u2" }, { env, props });
    expect(calls.filter((c) => c.url.includes("exchange"))).toHaveLength(1);
    expect(calls.filter((c) => !c.url.includes("exchange")).map((c) => c.auth)).toEqual([
      "Bearer sk_1",
      "Bearer sk_1",
    ]);
  });

  it("never shares a key between callers or environments", async () => {
    await executeGeneratedTool(publicTool, { key: "u" }, { env, props });
    await executeGeneratedTool(
      publicTool,
      { key: "u" },
      { env, props: { ...props, serviceToken: "knock_st_y" } },
    );
    expect(calls.filter((c) => c.url.includes("exchange"))).toHaveLength(2);
    keys = ["sk_3"];
    await executeGeneratedTool(publicTool, { key: "u", environment: "production" }, { env, props });
    expect(calls.at(-2)?.url).toBe(
      "https://control.knock.test/v1/api_keys/exchange?environment=production",
    );
  });

  it("exchanges again once when the public API rejects a cached key", async () => {
    await executeGeneratedTool(publicTool, { key: "u" }, { env, props });
    publicStatus = [401];
    const result = await executeGeneratedTool(publicTool, { key: "u" }, { env, props });
    expect(result.isError).toBeFalsy();
    expect(calls.filter((c) => !c.url.includes("exchange")).map((c) => c.auth)).toEqual([
      "Bearer sk_1",
      "Bearer sk_1",
      "Bearer sk_2",
    ]);
  });

  it("reports a failed key exchange as a tool error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 403 })),
    );
    const result = await executeGeneratedTool(publicTool, { key: "u" }, { env, props });
    expect(result.isError).toBe(true);
    expect((result.content[0] as { text: string }).text).toContain(
      "Could not get a public API key",
    );
  });
});
