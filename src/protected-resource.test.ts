import { afterEach, describe, expect, it, vi } from "vitest";

import {
  PROTECTED_RESOURCE_PATHS,
  authorizationServerMetadata,
  canonicalMcpResource,
  protectedResourceMetadata,
} from "./protected-resource";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("protected resource metadata", () => {
  it("serves the root and the /mcp path-suffixed paths", () => {
    expect(PROTECTED_RESOURCE_PATHS).toEqual([
      "/.well-known/oauth-protected-resource",
      "/.well-known/oauth-protected-resource/mcp",
    ]);
  });

  it("names the /mcp resource", () => {
    expect(canonicalMcpResource("https://mcp.knock.test/")).toBe("https://mcp.knock.test/mcp");
  });

  it("points at AuthKit as the only authorization server", async () => {
    const response = protectedResourceMetadata(
      "https://mcp.knock.test",
      "https://signin.knock.test/",
    );
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(await response.json()).toMatchObject({
      resource: "https://mcp.knock.test/mcp",
      authorization_servers: ["https://signin.knock.test"],
      bearer_methods_supported: ["header"],
    });
  });
});

describe("authorizationServerMetadata", () => {
  it("proxies AuthKit's metadata", async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ issuer: "https://signin.knock.test" }, { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await authorizationServerMetadata("https://signin.knock.test");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://signin.knock.test/.well-known/oauth-authorization-server",
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(await response.json()).toEqual({ issuer: "https://signin.knock.test" });
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=3600");
  });

  it("doesn't cache an AuthKit error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("down", { status: 503 })),
    );

    const response = await authorizationServerMetadata("https://signin.knock.test");

    expect(response.status).toBe(503);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("answers 502 when AuthKit can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network")));

    const response = await authorizationServerMetadata("https://signin.knock.test");

    expect(response.status).toBe(502);
  });
});
