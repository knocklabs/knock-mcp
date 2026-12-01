import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CONTROL_CREDENTIAL_REJECTED,
  TOKEN_EXCHANGE_PATH,
  getControlCredential,
} from "./control-credential";

function memoryKv() {
  const store = new Map<string, string>();
  return {
    store,
    get: vi.fn(async (key: string) => store.get(key) ?? null),
    put: vi.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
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

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

const granted = (expiresIn = 900) =>
  Response.json({ access_token: "control-jwt", token_type: "Bearer", expires_in: expiresIn });

describe("getControlCredential", () => {
  it("exchanges the subject token at the site's control", async () => {
    fetchMock.mockResolvedValueOnce(granted());
    const env = testEnv();

    const token = await getControlCredential(env, {
      subjectToken: "authkit-jwt",
      site: "eu1",
      clientId: "client_claude",
    });

    expect(token).toBe("control-jwt");
    const [requestUrl, init] = fetchMock.mock.calls[0];
    expect(requestUrl).toBe(`https://control.eu.knock.test${TOKEN_EXCHANGE_PATH}`);
    expect(init.headers.Authorization).toBe(`Basic ${btoa("knock-mcp:exchange-secret")}`);
    expect(init.headers["x-knock-client-id"]).toBe("client_claude");
    const body = new URLSearchParams(init.body);
    expect(body.get("grant_type")).toBe("urn:ietf:params:oauth:grant-type:token-exchange");
    expect(body.get("subject_token")).toBe("authkit-jwt");
    expect(body.get("subject_token_type")).toBe("urn:ietf:params:oauth:token-type:access_token");
    expect(body.get("requested_token_type")).toBe("urn:ietf:params:oauth:token-type:access_token");
  });

  it("form-encodes the client secret for Basic auth", async () => {
    fetchMock.mockResolvedValueOnce(granted());
    const env = { ...testEnv(), KNOCK_OAUTH_CLIENT_SECRET: "a b+c" };

    await getControlCredential(env, { subjectToken: "t", clientId: "c" });

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe(
      `Basic ${btoa("knock-mcp:a+b%2Bc")}`,
    );
  });

  it("uses us1 when no site is given", async () => {
    fetchMock.mockResolvedValueOnce(granted());
    await getControlCredential(testEnv(), { subjectToken: "t", clientId: "c" });
    expect(fetchMock.mock.calls[0][0]).toBe(`https://control.knock.test${TOKEN_EXCHANGE_PATH}`);
  });

  it("reuses a cached credential for the same subject token", async () => {
    fetchMock.mockResolvedValueOnce(granted());
    const env = testEnv();
    const input = { subjectToken: "authkit-jwt", clientId: "c" };

    await getControlCredential(env, input);
    expect(await getControlCredential(env, input)).toBe("control-jwt");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect([...env.OAUTH_KV.store.keys()][0]).not.toContain("authkit-jwt");
  });

  it("does not cache a credential too close to expiry", async () => {
    fetchMock.mockResolvedValueOnce(granted(90)).mockResolvedValueOnce(granted(90));
    const env = testEnv();
    const input = { subjectToken: "authkit-jwt", clientId: "c" };

    await getControlCredential(env, input);
    await getControlCredential(env, input);
    expect(env.OAUTH_KV.put).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("asks the user to sign in again when control rejects the token", async () => {
    fetchMock.mockResolvedValueOnce(new Response("invalid_grant", { status: 400 }));
    await expect(
      getControlCredential(testEnv(), { subjectToken: "t", clientId: "c" }),
    ).rejects.toThrow(CONTROL_CREDENTIAL_REJECTED);
  });

  it("reports an outage for other failures", async () => {
    fetchMock.mockResolvedValueOnce(new Response("oops", { status: 503 }));
    await expect(
      getControlCredential(testEnv(), { subjectToken: "t", clientId: "c" }),
    ).rejects.toThrow("Knock token exchange failed (503)");
  });

  it("rejects a malformed response", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ access_token: "x" }));
    await expect(
      getControlCredential(testEnv(), { subjectToken: "t", clientId: "c" }),
    ).rejects.toThrow("invalid response");
  });
});
