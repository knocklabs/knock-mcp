import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  MISSING_SESSION_CREDENTIALS,
  applySessionSentryContext,
  buildOauthProps,
  confirmationCaller,
  credentialKey,
  requireSessionAuth,
  resolveKnockAccessToken,
  sessionAuthFromProps,
} from "./session-auth";
import { SERVICE_TOKEN_CLIENT_ID } from "./service-token";

vi.mock("@sentry/cloudflare", () => ({
  setUser: vi.fn(),
  setTag: vi.fn(),
}));

function memoryKv() {
  const store = new Map<string, string>();
  return {
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

function testEnv() {
  return {
    OAUTH_KV: memoryKv(),
    KNOCK_CONTROL_URL: "https://control.knock.test",
    KNOCK_EU1_CONTROL_URL: "https://control.eu.knock.test",
    KNOCK_OAUTH_CLIENT_SECRET: "exchange-secret",
  };
}

describe("sessionAuthFromProps", () => {
  it("prefers a service token over an AuthKit token", () => {
    expect(
      sessionAuthFromProps({ serviceToken: "knock_st_direct", subjectToken: "authkit-jwt" }),
    ).toEqual({
      kind: "service_token",
      serviceToken: "knock_st_direct",
    });
  });

  it("reads an AuthKit token", () => {
    expect(sessionAuthFromProps({ subjectToken: "authkit-jwt" })).toEqual({
      kind: "oauth",
      subjectToken: "authkit-jwt",
    });
  });

  it("returns null when neither credential is present", () => {
    expect(sessionAuthFromProps({})).toBeNull();
    expect(sessionAuthFromProps(undefined)).toBeNull();
  });
});

describe("requireSessionAuth", () => {
  it("throws the shared missing-credentials error", () => {
    expect(() => requireSessionAuth({})).toThrow(MISSING_SESSION_CREDENTIALS);
  });
});

describe("buildOauthProps", () => {
  it("stores identity and tokens only, with no tool selection", () => {
    expect(
      buildOauthProps({
        subjectToken: "authkit-jwt",
        clientId: "client-1",
        site: "eu1",
      }),
    ).toEqual({
      authKind: "oauth",
      subjectToken: "authkit-jwt",
      clientId: "client-1",
      site: "eu1",
    });
  });

  it("marks a read-only grant", () => {
    expect(
      buildOauthProps({ subjectToken: "t", clientId: "c", site: "us1", readOnlyTools: true }),
    ).toMatchObject({ readOnlyTools: true });
  });
});

describe("resolveKnockAccessToken", () => {
  it("returns a service token without touching KV", async () => {
    const token = await resolveKnockAccessToken(testEnv(), {
      serviceToken: "knock_st_direct",
    });
    expect(token).toBe("knock_st_direct");
  });

  it("prefers a service token over an AuthKit token", async () => {
    const token = await resolveKnockAccessToken(testEnv(), {
      serviceToken: "knock_st_direct",
      subjectToken: "should-not-be-used",
    });
    expect(token).toBe("knock_st_direct");
  });

  it("exchanges an AuthKit token at the session's site", async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) =>
      Response.json({ access_token: "control-jwt", expires_in: 900 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      resolveKnockAccessToken(testEnv(), {
        subjectToken: "authkit-jwt",
        site: "eu1",
        clientId: "client-1",
      }),
    ).resolves.toBe("control-jwt");
    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://control.eu.knock.test/v1/oauth/token-exchange",
    );
    vi.unstubAllGlobals();
  });

  it("throws when neither credential is present", async () => {
    await expect(resolveKnockAccessToken(testEnv(), {})).rejects.toThrow(
      MISSING_SESSION_CREDENTIALS,
    );
  });
});

describe("applySessionSentryContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("tags oauth sessions with user id and default auth kind", async () => {
    const Sentry = await import("@sentry/cloudflare");
    applySessionSentryContext({
      subjectToken: "authkit-jwt",
      clientId: "client-1",
      userId: "user-1",
      email: "dev@example.com",
    });

    expect(Sentry.setUser).toHaveBeenCalledWith({ id: "user-1", email: "dev@example.com" });
    expect(Sentry.setTag).toHaveBeenCalledWith("knock.client_id", "client-1");
    expect(Sentry.setTag).toHaveBeenCalledWith("knock.auth_kind", "oauth");
  });

  it("tags service-token sessions from the credential, not persisted authKind", async () => {
    const Sentry = await import("@sentry/cloudflare");
    applySessionSentryContext({
      serviceToken: "knock_st_secret",
      clientId: SERVICE_TOKEN_CLIENT_ID,
      accountSlug: "acme",
    });

    expect(Sentry.setUser).toHaveBeenCalledWith({ id: "acme", email: undefined });
    expect(Sentry.setTag).toHaveBeenCalledWith("knock.auth_kind", "service_token");
    expect(Sentry.setTag).toHaveBeenCalledWith("knock.account_slug", "acme");
  });
});

describe("confirmationCaller", () => {
  const oauth = {
    subjectToken: "jwt-1",
    clientId: "client-1",
    site: "eu1" as const,
    accountId: "acct-1",
    userId: "u1",
  };

  it("binds OAuth confirmations to the person and client, not the access token", () => {
    expect(confirmationCaller(oauth)).toBe("oauth:eu1:acct-1:client-1:u1");
    expect(confirmationCaller({ ...oauth, subjectToken: "jwt-2" })).toBe(confirmationCaller(oauth));
    expect(confirmationCaller({ ...oauth, clientId: "client-2" })).not.toBe(
      confirmationCaller(oauth),
    );
  });

  it("binds OAuth confirmations to the account, which one person can switch between", () => {
    expect(confirmationCaller({ ...oauth, accountId: "acct-2" })).not.toBe(
      confirmationCaller(oauth),
    );
    expect(confirmationCaller({ ...oauth, accountId: undefined })).toBe("oauth_token:jwt-1");
  });

  it("falls back to the access token without a user id, and binds service tokens to the token", () => {
    expect(confirmationCaller({ subjectToken: "jwt-1" })).toBe("oauth_token:jwt-1");
    expect(confirmationCaller({ serviceToken: "knock_st_1" })).toBe("service_token:knock_st_1");
  });
});

describe("credentialKey", () => {
  it("changes with the access token, so caches never cross consent grants", async () => {
    const oauth = { subjectToken: "jwt-1", clientId: "client-1", userId: "u1" };
    expect(await credentialKey(oauth)).not.toBe(
      await credentialKey({ ...oauth, subjectToken: "jwt-2" }),
    );
    expect(await credentialKey(oauth)).not.toContain("jwt-1");
  });
});
