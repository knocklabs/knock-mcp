import { CORS_HEADERS } from "./cors";
import {
  siteFromKnockAccessToken,
  servedSites,
  type KnockSiteId,
  type ServedSitesEnv,
} from "./knock-sites";
import { MCP_ROUTE } from "./mcp-handler";

/**
 * mcp.knock.app is the one MCP URL for every Knock site. Each site whose data
 * must stay in its region runs its own deployment of this worker, and
 * mcp.knock.app hands that site's requests to it over a service binding,
 * untouched, before reading or caching anything. The site deployment checks
 * the token again itself.
 */
export const PUBLIC_MCP_ORIGIN = "https://mcp.knock.app";

export type SiteForwardingEnv = ServedSitesEnv & {
  DEV_ORIGIN?: string;
  /** This deployment's own origin. Unset means mcp.knock.app. */
  MCP_ORIGIN?: string;
  /** The eu1 deployment, bound only on the deployment behind mcp.knock.app. */
  EU1_MCP?: Fetcher;
};

/**
 * The origin a request was made to, which names the resource its token must be
 * for: this deployment's own, or mcp.knock.app when that deployment forwarded it.
 */
export function requestOrigin(request: Request, env: SiteForwardingEnv): string {
  if (env.DEV_ORIGIN) return env.DEV_ORIGIN;
  const own = (env.MCP_ORIGIN || PUBLIC_MCP_ORIGIN).replace(/\/$/, "");
  return new URL(request.url).origin === PUBLIC_MCP_ORIGIN ? PUBLIC_MCP_ORIGIN : own;
}

/**
 * The site an AuthKit token's account is on, when this deployment doesn't
 * serve that site. Reads the claim without checking the token, since only
 * the site's own deployment trusts it.
 */
export function siteToForward(token: string, env: SiteForwardingEnv): KnockSiteId | undefined {
  const site = siteFromKnockAccessToken(token);
  return site && !servedSites(env).includes(site) ? site : undefined;
}

function siteWorker(env: SiteForwardingEnv, site: KnockSiteId): Fetcher | undefined {
  return site === "eu1" ? env.EU1_MCP : undefined;
}

/**
 * Hands a request to its site's deployment. Without one (a site deployment
 * reached directly with another site's token), points the client at mcp.knock.app.
 */
export function forwardToSite(
  request: Request,
  env: SiteForwardingEnv,
  site: KnockSiteId,
): Promise<Response> | Response {
  const worker = siteWorker(env, site);
  if (worker) return worker.fetch(request);
  return Response.json(
    {
      jsonrpc: "2.0",
      error: {
        code: -32001,
        message: `This Knock account is in a region this server doesn't serve. Connect to ${PUBLIC_MCP_ORIGIN}${MCP_ROUTE} instead.`,
      },
      id: null,
    },
    { status: 403, headers: CORS_HEADERS },
  );
}

/**
 * The deployment to offer a service token that none of this deployment's sites
 * accepted. A service token doesn't say its site, so only asking tells.
 */
export function serviceTokenFallbackWorker(env: SiteForwardingEnv): Fetcher | undefined {
  const served = servedSites(env);
  return env.EU1_MCP && !served.includes("eu1") ? env.EU1_MCP : undefined;
}
