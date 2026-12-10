import type * as jose from "jose";

import { verifiedAuthKitSite } from "./authkit-token";
import { CORS_HEADERS } from "./cors";
import {
  KNOCK_SITE_IDS,
  servedSites,
  servesSomeSitesOnly,
  type KnockSiteId,
  type ServedSitesEnv,
} from "./knock-sites";
import { MCP_ROUTE } from "./mcp-handler";
import { bearerToken } from "./request-auth";
import { isKnockServiceToken } from "./service-token";
import { sha256Hex } from "./sha256";
import type { Props } from "./types";

/**
 * mcp.knock.app is the one MCP URL for every Knock site. Each site whose data
 * must stay in its region runs its own deployment of this worker, and
 * mcp.knock.app hands that site's requests to it over a service binding,
 * untouched, before reading or caching anything. The site deployment checks
 * the token again itself.
 */
export const PUBLIC_MCP_ORIGIN = "https://mcp.knock.app";

/**
 * The one URL that fronts every site for this family of deployments:
 * mcp.knock.app, or MCP_PUBLIC_ORIGIN for a family deployed beside it (v2 on
 * mcp-v2.knock.app, whose eu1 deployment takes the requests it forwards).
 */
export function publicMcpOrigin(env: { MCP_PUBLIC_ORIGIN?: string }): string {
  return (env.MCP_PUBLIC_ORIGIN || PUBLIC_MCP_ORIGIN).replace(/\/$/, "");
}

const SITE_HINT_TTL_SECONDS = 15 * 60;
const SITE_HINT_KEY_PREFIX = "service-token-site:v1:";

type SiteHintKv = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
};

export type SiteForwardingEnv = ServedSitesEnv & {
  /** AuthKit, whose signature a token needs before its site is trusted for routing. */
  KNOCK_AUTH_URL: string;
  /** This deployment's own origin. Unset means the public origin. */
  MCP_ORIGIN?: string;
  /** The URL that fronts every site; unset means mcp.knock.app. */
  MCP_PUBLIC_ORIGIN?: string;
  /** The eu1 deployment, bound only on the deployment behind mcp.knock.app. */
  EU1_MCP?: Fetcher;
  OAUTH_KV: SiteHintKv;
};

/**
 * The origin a request was made to, which names the resource its token must be
 * for: this deployment's own, or mcp.knock.app when that deployment forwarded it.
 */
export function requestOrigin(
  request: Request,
  env: Pick<SiteForwardingEnv, "DEV_ORIGIN" | "MCP_ORIGIN" | "MCP_PUBLIC_ORIGIN">,
): string {
  if (env.DEV_ORIGIN) return env.DEV_ORIGIN;
  const publicOrigin = publicMcpOrigin(env);
  const own = (env.MCP_ORIGIN || publicOrigin).replace(/\/$/, "");
  return new URL(request.url).origin === publicOrigin ? publicOrigin : own;
}

/**
 * The site an AuthKit token's account is on, when this deployment doesn't
 * serve that site. Only a token AuthKit signed is routed on its claim; the
 * site's own deployment still checks it fully. Rethrows failures to fetch
 * AuthKit's keys.
 */
export async function siteToForward(
  token: string,
  env: ServedSitesEnv & { KNOCK_AUTH_URL: string },
  options: { jwks?: jose.JWTVerifyGetKey } = {},
): Promise<KnockSiteId | undefined> {
  const served = servedSites(env);
  if (served.length === KNOCK_SITE_IDS.length) return undefined;
  const site = await verifiedAuthKitSite(token, { authUrl: env.KNOCK_AUTH_URL, ...options });
  return site && !served.includes(site) ? site : undefined;
}

function siteWorker(env: SiteForwardingEnv, site: KnockSiteId): Fetcher | undefined {
  return site === "eu1" ? env.EU1_MCP : undefined;
}

/** Points a client whose account is in another region at the public origin. */
export function wrongRegionResponse(env: { MCP_PUBLIC_ORIGIN?: string } = {}): Response {
  return Response.json(
    {
      jsonrpc: "2.0",
      error: {
        code: -32001,
        message: `This Knock account is in a region this server doesn't serve. Connect to ${publicMcpOrigin(env)}${MCP_ROUTE} instead.`,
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
export function serviceTokenFallbackWorker(
  env: Pick<SiteForwardingEnv, keyof ServedSitesEnv | "EU1_MCP">,
): Fetcher | undefined {
  return env.EU1_MCP && !servedSites(env).includes("eu1") ? env.EU1_MCP : undefined;
}

export type McpRouteHandlers = {
  /** Checks the bearer here. Null means sign in again; throwing means an outage. */
  authenticate: () => Promise<Props | null>;
  serve: (props: Props) => Promise<Response> | Response;
  signIn: () => Response;
  unavailable: (error: unknown) => Response;
};

/**
 * Serves an MCP request here or hands it to its site's deployment. AuthKit
 * tokens name their site; a service token is checked here first, then offered
 * to the fallback deployment, which is remembered for that token for a while.
 */
export async function routeMcpRequest(
  request: Request,
  env: SiteForwardingEnv,
  handlers: McpRouteHandlers,
  options: { jwks?: jose.JWTVerifyGetKey } = {},
): Promise<Response> {
  const token = bearerToken(request);
  // A bad KNOCK_SERVED_SITES is a config error, not an AuthKit outage: let it throw here.
  servedSites(env);
  let site: KnockSiteId | undefined;
  try {
    site = token ? await siteToForward(token, env, options) : undefined;
  } catch (error) {
    return handlers.unavailable(error);
  }
  if (site) {
    const worker = siteWorker(env, site);
    return worker ? sendTo(worker, request, handlers) : wrongRegionResponse(env);
  }

  const serviceToken = token && isKnockServiceToken(token) ? token : undefined;
  const fallback = serviceToken ? serviceTokenFallbackWorker(env) : undefined;
  const hintKey = fallback && serviceToken ? await siteHintKey(serviceToken) : undefined;
  if (fallback && hintKey && (await readSiteHint(env.OAUTH_KV, hintKey))) {
    return sendTo(fallback, request, handlers);
  }

  let props: Props | null;
  try {
    props = await handlers.authenticate();
  } catch (error) {
    if (!fallback) return handlers.unavailable(error);
    // This site couldn't check the token, but the fallback's own site might own it.
    const response = await sendTo(fallback, request, handlers);
    return response.status === 401 ? handlers.unavailable(error) : response;
  }
  if (props) return handlers.serve(props);

  if (fallback && hintKey) {
    const response = await sendTo(fallback, request, handlers);
    if (response.status < 500 && response.status !== 401 && response.status !== 403) {
      await writeSiteHint(env.OAUTH_KV, hintKey);
    }
    return response;
  }
  if (serviceToken && servesSomeSitesOnly(env)) return wrongRegionResponse(env);
  return handlers.signIn();
}

async function sendTo(
  worker: Fetcher,
  request: Request,
  handlers: McpRouteHandlers,
): Promise<Response> {
  try {
    return await worker.fetch(request);
  } catch (error) {
    return handlers.unavailable(error);
  }
}

async function siteHintKey(token: string): Promise<string> {
  return `${SITE_HINT_KEY_PREFIX}${await sha256Hex(token)}`;
}

async function readSiteHint(kv: SiteHintKv, key: string): Promise<boolean> {
  try {
    return (await kv.get(key)) !== null;
  } catch {
    return false;
  }
}

async function writeSiteHint(kv: SiteHintKv, key: string): Promise<void> {
  try {
    await kv.put(key, "elsewhere", { expirationTtl: SITE_HINT_TTL_SECONDS });
  } catch {
    // A missed hint only costs the next request one more check here.
  }
}
