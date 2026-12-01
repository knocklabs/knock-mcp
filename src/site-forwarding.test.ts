import * as jose from "jose";
import { describe, expect, it, vi } from "vitest";

import { servedSites } from "./knock-sites";
import type { Props } from "./types";
import {
  requestOrigin,
  routeMcpRequest,
  serviceTokenFallbackWorker,
  siteToForward,
} from "./site-forwarding";

const tokenFor = (account: string) =>
  new jose.UnsecuredJWT({ "urn:knock:account": account }).encode();

const fakeWorker = (response?: Response) => {
  const fetch = vi.fn(async (_request: Request) => response?.clone() ?? new Response("from eu1"));
  return { fetch } as unknown as Fetcher & { fetch: typeof fetch };
};

describe("servedSites", () => {
  it("serves every site when unset", () => {
    expect(servedSites({})).toEqual(["us1", "eu1"]);
  });

  it("reads the listed sites", () => {
    expect(servedSites({ KNOCK_SERVED_SITES: " eu1 " })).toEqual(["eu1"]);
  });

  it("refuses a site it doesn't know rather than serving every site", () => {
    expect(() => servedSites({ KNOCK_SERVED_SITES: "US1" })).toThrow("unknown sites: US1");
  });

  it("serves every site in local development", () => {
    expect(servedSites({ KNOCK_SERVED_SITES: "us1", DEV_ORIGIN: "http://localhost:8788" })).toEqual(
      ["us1", "eu1"],
    );
  });
});

describe("siteToForward", () => {
  const usDeployment = { KNOCK_SERVED_SITES: "us1" };

  it("names the site of a token from a site this deployment doesn't serve", () => {
    expect(siteToForward(tokenFor("eu1:acct_1"), usDeployment)).toBe("eu1");
  });

  it("keeps a token from a served site", () => {
    expect(siteToForward(tokenFor("acct_1"), usDeployment)).toBeUndefined();
  });

  it("keeps tokens that aren't AuthKit tokens, so they're checked here", () => {
    expect(siteToForward("knock_st_abc", usDeployment)).toBeUndefined();
    expect(siteToForward(tokenFor("ap9:acct_1"), usDeployment)).toBeUndefined();
  });

  it("forwards nothing when the deployment serves every site", () => {
    expect(siteToForward(tokenFor("eu1:acct_1"), {})).toBeUndefined();
  });
});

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

const servedProps = { authKind: "service_token" } as unknown as Props;

function handlers(authenticate: () => Promise<Props | null>) {
  return {
    authenticate: vi.fn(authenticate),
    serve: vi.fn(() => new Response("served here")),
    signIn: vi.fn(() => new Response("sign in", { status: 401 })),
    unavailable: vi.fn(() => new Response("unavailable", { status: 503 })),
  };
}

const mcpRequest = (token: string, url = "https://mcp.knock.app/mcp") =>
  new Request(url, { method: "POST", body: "{}", headers: { Authorization: `Bearer ${token}` } });

describe("routeMcpRequest", () => {
  const usDeployment = (worker: Fetcher, kv = memoryKv()) => ({
    KNOCK_SERVED_SITES: "us1",
    EU1_MCP: worker,
    OAUTH_KV: kv,
  });

  it("hands an eu1 AuthKit token to the eu1 deployment without checking it here", async () => {
    const worker = fakeWorker();
    const h = handlers(async () => servedProps);
    const request = mcpRequest(tokenFor("eu1:acct_1"));

    const response = await routeMcpRequest(request, usDeployment(worker), h);

    expect(await response.text()).toBe("from eu1");
    expect(worker.fetch).toHaveBeenCalledWith(request);
    expect(h.authenticate).not.toHaveBeenCalled();
  });

  it("serves a us1 AuthKit token here", async () => {
    const worker = fakeWorker();
    const h = handlers(async () => servedProps);

    const response = await routeMcpRequest(mcpRequest(tokenFor("acct_1")), usDeployment(worker), h);

    expect(await response.text()).toBe("served here");
    expect(worker.fetch).not.toHaveBeenCalled();
  });

  it("offers a service token us1 rejects to eu1, and remembers that for the next request", async () => {
    const worker = fakeWorker();
    const env = usDeployment(worker);
    const h = handlers(async () => null);

    await routeMcpRequest(mcpRequest("knock_st_eu"), env, h);
    const second = await routeMcpRequest(mcpRequest("knock_st_eu"), env, h);

    expect(await second.text()).toBe("from eu1");
    expect(h.authenticate).toHaveBeenCalledTimes(1);
    expect(worker.fetch).toHaveBeenCalledTimes(2);
  });

  it("doesn't remember a service token eu1 rejects too", async () => {
    const worker = fakeWorker(new Response("sign in", { status: 401 }));
    const env = usDeployment(worker);

    const response = await routeMcpRequest(
      mcpRequest("knock_st_bad"),
      env,
      handlers(async () => null),
    );

    expect(response.status).toBe(401);
    expect(env.OAUTH_KV.store.size).toBe(0);
  });

  it("still lets eu1 serve its service token while us1 is down", async () => {
    const worker = fakeWorker();
    const h = handlers(async () => {
      throw new Error("us1 whoami 503");
    });

    const response = await routeMcpRequest(mcpRequest("knock_st_eu"), usDeployment(worker), h);

    expect(await response.text()).toBe("from eu1");
    expect(h.unavailable).not.toHaveBeenCalled();
  });

  it("reports an outage, not a sign-in, when us1 is down and eu1 doesn't know the token", async () => {
    const worker = fakeWorker(new Response("sign in", { status: 401 }));
    const h = handlers(async () => {
      throw new Error("us1 whoami 503");
    });

    const response = await routeMcpRequest(mcpRequest("knock_st_us"), usDeployment(worker), h);

    expect(response.status).toBe(503);
  });

  it("reports an outage when the eu1 deployment can't be reached", async () => {
    const worker = {
      fetch: vi.fn(async () => {
        throw new Error("no such worker");
      }),
    } as unknown as Fetcher;
    const h = handlers(async () => servedProps);

    const response = await routeMcpRequest(
      mcpRequest(tokenFor("eu1:acct_1")),
      usDeployment(worker),
      h,
    );

    expect(response.status).toBe(503);
    expect(h.unavailable).toHaveBeenCalled();
  });

  it("points another region's tokens at mcp.knock.app on a site deployment", async () => {
    const euDeployment = { KNOCK_SERVED_SITES: "eu1", OAUTH_KV: memoryKv() };

    const authKit = await routeMcpRequest(
      mcpRequest(tokenFor("acct_1"), "https://mcp.eu.knock.app/mcp"),
      euDeployment,
      handlers(async () => servedProps),
    );
    const serviceToken = await routeMcpRequest(
      mcpRequest("knock_st_us", "https://mcp.eu.knock.app/mcp"),
      euDeployment,
      handlers(async () => null),
    );

    for (const response of [authKit, serviceToken]) {
      expect(response.status).toBe(403);
      const body = (await response.json()) as { error: { message: string } };
      expect(body.error.message).toContain("https://mcp.knock.app/mcp");
    }
  });

  it("asks a client with no usable token to sign in", async () => {
    const h = handlers(async () => null);

    const response = await routeMcpRequest(
      new Request("https://mcp.knock.app/mcp", { method: "POST" }),
      usDeployment(fakeWorker()),
      h,
    );

    expect(response.status).toBe(401);
    expect(h.signIn).toHaveBeenCalled();
  });
});

describe("serviceTokenFallbackWorker", () => {
  it("is the eu1 deployment when this one doesn't serve eu1", () => {
    const worker = fakeWorker();
    expect(
      serviceTokenFallbackWorker({
        KNOCK_SERVED_SITES: "us1",
        EU1_MCP: worker,
        OAUTH_KV: memoryKv(),
      }),
    ).toBe(worker);
  });

  it("is nothing on a deployment that serves eu1 itself", () => {
    expect(
      serviceTokenFallbackWorker({ EU1_MCP: fakeWorker(), OAUTH_KV: memoryKv() }),
    ).toBeUndefined();
  });
});

describe("requestOrigin", () => {
  const euDeployment = { MCP_ORIGIN: "https://mcp.eu.knock.app" };

  it("is mcp.knock.app for a request that deployment forwarded", () => {
    expect(requestOrigin(new Request("https://mcp.knock.app/mcp"), euDeployment)).toBe(
      "https://mcp.knock.app",
    );
  });

  it("is the deployment's own origin otherwise", () => {
    expect(requestOrigin(new Request("https://mcp.eu.knock.app/mcp"), euDeployment)).toBe(
      "https://mcp.eu.knock.app",
    );
    expect(requestOrigin(new Request("https://evil.example/mcp"), euDeployment)).toBe(
      "https://mcp.eu.knock.app",
    );
  });

  it("is DEV_ORIGIN in local development", () => {
    expect(
      requestOrigin(new Request("https://mcp.knock.app/mcp"), {
        ...euDeployment,
        DEV_ORIGIN: "http://localhost:8788",
      }),
    ).toBe("http://localhost:8788");
  });
});
