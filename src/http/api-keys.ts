import { getKnockControlBaseUrl, type KnockControlUrlEnv } from "../knock-control-url";
import { sha256Hex } from "../sha256";
import { requireSessionAuth, resolveKnockAccessToken } from "../session-auth";
import type { ControlCredentialEnv } from "../control-credential";
import type { Props } from "../types";
import { buildKnockMcpClientHeaders } from "../knock-client-user-agent";

/**
 * Public API calls need an environment's secret key, not the session's
 * Management API credential. The worker exchanges one for the other
 * (`POST /v1/api_keys/exchange`) and keeps the key in this isolate for a few
 * minutes. The key never reaches the model.
 *
 * Requests share isolates, so the cache key includes a hash of the caller's
 * own credential: one caller's key can never serve another.
 */
const TTL_MS = 5 * 60 * 1000;
const MAX_ENTRIES = 500;

interface CachedKey {
  apiKey: string;
  expiresAt: number;
}

const cache = new Map<string, CachedKey>();

export type ApiKeyEnv = ControlCredentialEnv & KnockControlUrlEnv;

export class ApiKeyExchangeError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiKeyExchangeError";
  }
}

async function cacheKey(props: Props, environment: string | undefined): Promise<string> {
  const auth = requireSessionAuth(props);
  const credential = auth.kind === "service_token" ? auth.serviceToken : auth.subjectToken;
  return `${await sha256Hex(credential)}:${props.site ?? "us1"}:${environment ?? ""}`;
}

/** The secret key for an environment (or the account default), from the cache when it can. */
export async function getPublicApiKey(
  env: ApiKeyEnv,
  props: Props,
  environment: string | undefined,
): Promise<string> {
  const key = await cacheKey(props, environment);
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.apiKey;
  cache.delete(key);

  const apiKey = await exchange(env, props, environment);
  if (cache.size >= MAX_ENTRIES) {
    // Maps iterate in insertion order, so this drops the oldest entry.
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { apiKey, expiresAt: Date.now() + TTL_MS });
  return apiKey;
}

/** Forgets a key the public API rejected, so the next call exchanges again. */
export async function forgetPublicApiKey(
  props: Props,
  environment: string | undefined,
): Promise<void> {
  cache.delete(await cacheKey(props, environment));
}

/** For tests. */
export function clearPublicApiKeyCache(): void {
  cache.clear();
}

async function exchange(env: ApiKeyEnv, props: Props, environment: string | undefined) {
  const url = new URL(`${getKnockControlBaseUrl(env, props.site)}/v1/api_keys/exchange`);
  if (environment) url.searchParams.set("environment", environment);
  const token = await resolveKnockAccessToken(env, props);
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      "x-knock-client-id": props.clientId,
      ...buildKnockMcpClientHeaders(props.clientApplication),
    },
  });
  const text = await response.text();
  if (!response.ok) {
    throw new ApiKeyExchangeError(
      `Could not get a public API key${environment ? ` for environment ${environment}` : ""} (HTTP ${response.status}): ${text.slice(0, 500)}`,
      response.status,
    );
  }
  const body = JSON.parse(text) as { api_key?: unknown };
  if (typeof body.api_key !== "string" || !body.api_key) {
    throw new ApiKeyExchangeError("The API key exchange returned no key", response.status);
  }
  return body.api_key;
}
