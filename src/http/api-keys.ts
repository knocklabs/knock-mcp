import type { IsolateCache } from "./isolate-cache";
import { appendQuery } from "./query";

export interface ApiKeyExchangeConfig {
  controlBaseUrl: string;
  /** Headers for the Management API call: bearer token, client ID, user agent. */
  mapiHeaders: () => Promise<Record<string, string>>;
  /** Keys kept between requests, under the credential they were exchanged for. */
  shared?: { cache: IsolateCache<string>; credentialKey: () => Promise<string> };
}

/** The session's token couldn't be exchanged for a key; reported to the model as a tool error. */
export class ApiKeyExchangeError extends Error {}

/**
 * Exchanges the session's Management API token for an environment's secret
 * key via `POST /v1/api_keys/exchange`. Keeps it for this request, and for
 * later ones with the same credential that reach this isolate. The key is
 * never returned to the model.
 */
export class ApiKeyCache {
  private readonly keys = new Map<string, Promise<string>>();
  private readonly config: ApiKeyExchangeConfig;

  constructor(config: ApiKeyExchangeConfig) {
    this.config = config;
  }

  /** `environment` undefined means the account's default environment. */
  get(environment: string | undefined): Promise<string> {
    const cacheKey = environment ?? "";
    let key = this.keys.get(cacheKey);
    if (!key) {
      const pending = this.load(environment);
      key = pending;
      this.keys.set(cacheKey, pending);
      // Don't cache failures: the next call should retry. Only evict this
      // attempt, not a newer one started after forget().
      pending.catch(() => {
        if (this.keys.get(cacheKey) === pending) this.keys.delete(cacheKey);
      });
    }
    return key;
  }

  /** Drops a cached key, e.g. after the public API rejects it. */
  async forget(environment: string | undefined): Promise<void> {
    this.keys.delete(environment ?? "");
    const { shared } = this.config;
    if (shared) shared.cache.delete(await this.sharedKey(shared, environment));
  }

  private async load(environment: string | undefined): Promise<string> {
    const { shared } = this.config;
    if (!shared) return this.exchange(environment);
    const key = await this.sharedKey(shared, environment);
    const cached = shared.cache.get(key);
    if (cached !== undefined) return cached;
    const exchanged = await this.exchange(environment);
    shared.cache.set(key, exchanged);
    return exchanged;
  }

  private async sharedKey(
    shared: NonNullable<ApiKeyExchangeConfig["shared"]>,
    environment: string | undefined,
  ): Promise<string> {
    return JSON.stringify([await shared.credentialKey(), environment ?? null]);
  }

  private async exchange(environment: string | undefined): Promise<string> {
    const label = environment ? `environment "${environment}"` : "the default environment";
    const url = new URL(`${this.config.controlBaseUrl}/v1/api_keys/exchange`);
    appendQuery(url.searchParams, "type", "secret");
    if (environment !== undefined) appendQuery(url.searchParams, "environment", environment);

    const response = await fetch(url.toString(), {
      method: "POST",
      headers: await this.config.mapiHeaders(),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new ApiKeyExchangeError(
        `Could not get an API key for ${label} (${response.status})${detail ? `: ${detail.slice(0, 300)}` : ""}`,
      );
    }
    const body = (await response.json().catch(() => null)) as { api_key?: unknown } | null;
    if (typeof body?.api_key !== "string" || !body.api_key) {
      throw new ApiKeyExchangeError(
        `Could not get an API key for ${label}: the exchange returned no key`,
      );
    }
    return body.api_key;
  }
}
