import { beforeEach, describe, expect, it, vi } from "vitest";

import { verifyAuthKitToken } from "./authkit-token";
import { FULL_GRANT } from "./consent-grant";
import { authenticateMcpRequest } from "./request-auth";
import { resolveKnockServiceToken } from "./service-token";

vi.mock("./authkit-token", () => ({ verifyAuthKitToken: vi.fn() }));
vi.mock("./service-token", () => ({ resolveKnockServiceToken: vi.fn() }));

const RESOURCE = "https://mcp.knock.test/mcp";
const env = {
  KNOCK_AUTH_URL: "https://signin.knock.test",
  OAUTH_KV: { get: async () => null, put: async () => {} },
} as unknown as Env;

const request = (authorization?: string, query = "") =>
  new Request(`https://mcp.knock.test/mcp${query}`, {
    method: "POST",
    headers: authorization ? { Authorization: authorization } : {},
  });

beforeEach(() => {
  vi.mocked(verifyAuthKitToken).mockReset();
  vi.mocked(resolveKnockServiceToken).mockReset().mockResolvedValue(null);
});

describe("authenticateMcpRequest", () => {
  it("returns null without a bearer token", async () => {
    expect(await authenticateMcpRequest(request(), env, RESOURCE)).toBeNull();
    expect(await authenticateMcpRequest(request("Basic abc"), env, RESOURCE)).toBeNull();
    expect(resolveKnockServiceToken).not.toHaveBeenCalled();
  });

  it("uses service token props when the bearer is a service token", async () => {
    const props = { authKind: "service_token" as const, serviceToken: "knock_st_1" };
    vi.mocked(resolveKnockServiceToken).mockResolvedValue({ props } as never);

    expect(await authenticateMcpRequest(request("Bearer knock_st_1"), env, RESOURCE)).toBe(props);
    expect(verifyAuthKitToken).not.toHaveBeenCalled();
  });

  it("builds OAuth props from a verified AuthKit token and the URL's tool groups", async () => {
    vi.mocked(verifyAuthKitToken).mockResolvedValue({
      userId: "user_1",
      clientId: "client_claude",
      site: "eu1",
      email: "dev@example.com",
      grant: FULL_GRANT,
    });

    const props = await authenticateMcpRequest(
      request("Bearer authkit-jwt", "?groups=debug"),
      env,
      RESOURCE,
    );

    expect(verifyAuthKitToken).toHaveBeenCalledWith("authkit-jwt", {
      authUrl: "https://signin.knock.test",
      resource: RESOURCE,
    });
    expect(props).toMatchObject({
      authKind: "oauth",
      subjectToken: "authkit-jwt",
      clientId: "client_claude",
      site: "eu1",
      selectedGroups: ["debug"],
    });
  });

  it("narrows a read-only session's tools", async () => {
    vi.mocked(verifyAuthKitToken).mockResolvedValue({
      userId: "user_1",
      clientId: "client_claude",
      site: "us1",
      grant: { access: "read_only", environments: "all" },
    });

    const props = await authenticateMcpRequest(request("Bearer authkit-jwt"), env, RESOURCE);

    expect(props?.mapiAccessMode).toBe("read");
    expect(props?.selectedGroups).not.toContain("knock-agent");
  });

  it("returns null when the AuthKit token does not verify", async () => {
    vi.mocked(verifyAuthKitToken).mockResolvedValue(null);
    expect(await authenticateMcpRequest(request("Bearer bad"), env, RESOURCE)).toBeNull();
  });
});
