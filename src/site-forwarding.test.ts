import * as jose from "jose";
import { describe, expect, it, vi } from "vitest";

import { servedSites } from "./knock-sites";
import {
  forwardToSite,
  requestOrigin,
  serviceTokenFallbackWorker,
  siteToForward,
} from "./site-forwarding";

const tokenFor = (account: string) =>
  new jose.UnsecuredJWT({ "urn:knock:account": account }).encode();

const fakeWorker = () => {
  const fetch = vi.fn(async (_request: Request) => new Response("from eu1"));
  return { fetch } as unknown as Fetcher & { fetch: typeof fetch };
};

describe("servedSites", () => {
  it("serves every site when unset", () => {
    expect(servedSites({})).toEqual(["us1", "eu1"]);
  });

  it("reads the listed sites and drops unknown ones", () => {
    expect(servedSites({ KNOCK_SERVED_SITES: " eu1 , ap9" })).toEqual(["eu1"]);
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

describe("forwardToSite", () => {
  it("hands the request to the site's deployment untouched", async () => {
    const worker = fakeWorker();
    const request = new Request("https://mcp.knock.app/mcp", { method: "POST", body: "{}" });

    const response = await forwardToSite(request, { EU1_MCP: worker }, "eu1");

    expect(await response.text()).toBe("from eu1");
    expect(worker.fetch).toHaveBeenCalledWith(request);
  });

  it("points the client at mcp.knock.app without a deployment for the site", async () => {
    const response = await forwardToSite(
      new Request("https://mcp.eu.knock.app/mcp"),
      { KNOCK_SERVED_SITES: "eu1" },
      "us1",
    );

    expect(response.status).toBe(403);
    const body = (await response.json()) as { error: { message: string } };
    expect(body.error.message).toContain("https://mcp.knock.app/mcp");
  });
});

describe("serviceTokenFallbackWorker", () => {
  it("is the eu1 deployment when this one doesn't serve eu1", () => {
    const worker = fakeWorker();
    expect(serviceTokenFallbackWorker({ KNOCK_SERVED_SITES: "us1", EU1_MCP: worker })).toBe(worker);
  });

  it("is nothing on a deployment that serves eu1 itself", () => {
    expect(serviceTokenFallbackWorker({ EU1_MCP: fakeWorker() })).toBeUndefined();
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
