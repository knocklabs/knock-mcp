import { describe, expect, it } from "vitest";

import { resolveClientApplication } from "./client-application";

function memoryKv() {
  const store = new Map<string, string>();
  return {
    store,
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

const post = (body: unknown) =>
  new Request("https://mcp.knock.test/mcp", { method: "POST", body: JSON.stringify(body) });

describe("resolveClientApplication", () => {
  it("reads clientInfo from initialize and remembers it for the client", async () => {
    const kv = memoryKv();
    const initialize = post({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { clientInfo: { name: "claude-ai", title: "Claude", version: "1" } },
    });

    expect(await resolveClientApplication(initialize, kv, "client_1")).toEqual({ name: "Claude" });
    // The body is still readable by the MCP handler.
    expect(((await initialize.json()) as { method: string }).method).toBe("initialize");

    const later = post({ jsonrpc: "2.0", id: 2, method: "tools/list" });
    expect(await resolveClientApplication(later, kv, "client_1")).toEqual({ name: "Claude" });
    expect(await resolveClientApplication(later, kv, "client_2")).toBeUndefined();
  });

  it("reads clientInfo from a 2026-era request's _meta", async () => {
    const request = post({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        _meta: {
          "io.modelcontextprotocol/clientInfo": {
            name: "cursor",
            version: "2",
            websiteUrl: "https://cursor.com",
          },
        },
      },
    });

    expect(await resolveClientApplication(request, memoryKv(), "client_1")).toEqual({
      name: "cursor",
      url: "https://cursor.com",
    });
  });

  it("ignores bodies that are not JSON-RPC", async () => {
    const request = new Request("https://mcp.knock.test/mcp", { method: "POST", body: "nope" });
    expect(await resolveClientApplication(request, memoryKv(), "client_1")).toBeUndefined();
  });
});
