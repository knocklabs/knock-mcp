import { getKnockControlBaseUrl, type KnockControlUrlEnv } from "./knock-control-url";
import {
  DEFAULT_KNOCK_SITE,
  isKnockSiteId,
  servedSites,
  type KnockSiteId,
  type ServedSitesEnv,
} from "./knock-sites";
import { sha256Hex } from "./sha256";
import { allToolGroupKeys } from "./tool-groups";
import type { Props } from "./types";

/** Knock Management API service tokens (`https://docs.knock.app/developer-tools/service-tokens`). */
export const KNOCK_SERVICE_TOKEN_PREFIX = "knock_st_";

/** Sentinel `x-knock-client-id` for service-token MCP sessions (no AuthKit client). */
export const SERVICE_TOKEN_CLIENT_ID = "knock-mcp-service-token";

export interface ServiceTokenIdentity {
  accountSlug: string;
  accountName: string;
  /** Site whose control accepted the token. Identities cached before sites existed omit it (us1). */
  site?: KnockSiteId;
}

const IDENTITY_CACHE_TTL_SECONDS = 15 * 60;
const IDENTITY_CACHE_KEY_PREFIX = "service-token-identity:v2:";

type IdentityCacheKv = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
};

type ServiceTokenEnv = KnockControlUrlEnv &
  ServedSitesEnv & {
    OAUTH_KV: IdentityCacheKv;
  };

export function isKnockServiceToken(token: string): boolean {
  return token.startsWith(KNOCK_SERVICE_TOKEN_PREFIX);
}

/**
 * Build MCP session props for a validated service token.
 * Service-token sessions enable every tool group with read/write Management
 * API access; the token's own scopes are the real authorization boundary.
 */
export function buildServiceTokenProps(
  serviceToken: string,
  identity?: ServiceTokenIdentity,
): Props {
  return {
    authKind: "service_token",
    serviceToken,
    clientId: SERVICE_TOKEN_CLIENT_ID,
    selectedGroups: allToolGroupKeys(),
    mapiAccessMode: "read_write",
    ...(identity ? { accountSlug: identity.accountSlug, accountName: identity.accountName } : {}),
    ...(identity?.site && identity.site !== DEFAULT_KNOCK_SITE ? { site: identity.site } : {}),
  };
}

function identityCacheKey(tokenHash: string): string {
  return `${IDENTITY_CACHE_KEY_PREFIX}${tokenHash}`;
}

export function parseWhoamiIdentity(body: unknown): ServiceTokenIdentity | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  if (record.type !== "service_token") return null;
  if (typeof record.account_slug !== "string" || !record.account_slug) return null;
  return {
    accountSlug: record.account_slug,
    accountName:
      typeof record.account_name === "string" ? record.account_name : record.account_slug,
  };
}

async function readCachedIdentity(
  kv: IdentityCacheKv,
  tokenHash: string,
): Promise<ServiceTokenIdentity | null> {
  try {
    const raw = await kv.get(identityCacheKey(tokenHash));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ServiceTokenIdentity>;
    if (typeof parsed.accountSlug !== "string" || !parsed.accountSlug) return null;
    return {
      accountSlug: parsed.accountSlug,
      accountName: typeof parsed.accountName === "string" ? parsed.accountName : parsed.accountSlug,
      ...(isKnockSiteId(parsed.site) ? { site: parsed.site } : {}),
    };
  } catch {
    return null;
  }
}

async function writeCachedIdentity(
  kv: IdentityCacheKv,
  tokenHash: string,
  identity: ServiceTokenIdentity,
): Promise<void> {
  try {
    await kv.put(identityCacheKey(tokenHash), JSON.stringify(identity), {
      expirationTtl: IDENTITY_CACHE_TTL_SECONDS,
    });
  } catch (error) {
    console.warn("Service-token identity cache write failed", error);
  }
}

/**
 * Validates a Knock service token via Management API `/v1/whoami`, asking the
 * control of each site this deployment serves in turn, since a service token belongs to exactly one site.
 * Caches identity (not the token) so repeat MCP requests skip the probe.
 */
async function validateKnockServiceToken(
  token: string,
  env: ServiceTokenEnv,
): Promise<ServiceTokenIdentity | null> {
  const tokenHash = await sha256Hex(token);
  const sites = servedSites(env);
  const cached = await readCachedIdentity(env.OAUTH_KV, tokenHash);
  if (cached && sites.includes(cached.site ?? DEFAULT_KNOCK_SITE)) return cached;

  // One site being down must not lock out tokens from another, so keep asking
  // and only fail when no site accepted the token and some site couldn't answer.
  let outage: unknown;
  for (const site of sites) {
    let identity: ServiceTokenIdentity | null;
    try {
      identity = await whoamiAtSite(token, env, site);
    } catch (error) {
      outage ??= error;
      continue;
    }
    if (identity) {
      await writeCachedIdentity(env.OAUTH_KV, tokenHash, identity);
      return identity;
    }
  }
  if (outage) throw outage;
  return null;
}

async function whoamiAtSite(
  token: string,
  env: ServiceTokenEnv,
  site: KnockSiteId,
): Promise<ServiceTokenIdentity | null> {
  const url = `${getKnockControlBaseUrl(env, site)}/v1/whoami`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "x-knock-client-id": SERVICE_TOKEN_CLIENT_ID,
    },
  });

  // Only auth failures should look like "not a service token here" (OAuth 401).
  // 429 / 5xx / other errors must throw so headless clients retry instead of
  // starting a browser consent flow.
  if (response.status === 401 || response.status === 403) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Knock service token validation failed (${response.status})`);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error("Knock service token validation failed (invalid whoami body)");
  }

  // Wrong credential class (e.g. oauth_context) is a miss, not an outage.
  if (
    !body ||
    typeof body !== "object" ||
    (body as Record<string, unknown>).type !== "service_token"
  ) {
    return null;
  }

  const identity = parseWhoamiIdentity(body);
  if (!identity) {
    throw new Error("Knock service token validation failed (incomplete whoami identity)");
  }
  return { ...identity, site };
}

/**
 * Accept `knock_st_…` bearers. Other bearers return null so they can be
 * checked as AuthKit tokens.
 */
export async function resolveKnockServiceToken(
  token: string,
  env: ServiceTokenEnv,
): Promise<{ props: Props } | null> {
  if (!isKnockServiceToken(token)) {
    return null;
  }

  const identity = await validateKnockServiceToken(token, env);
  if (!identity) {
    return null;
  }

  return { props: buildServiceTokenProps(token, identity) };
}
