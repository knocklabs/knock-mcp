import { appendQuery } from "./query";

export interface ApiKeyExchangeConfig {
  controlBaseUrl: string;
  /** Headers for the Management API call: bearer token, client ID, user agent. */
  mapiHeaders: () => Promise<Record<string, string>>;
}

/**
 * Exchanges the session's Management API token for an environment's secret
 * key via `POST /v1/api_keys/exchange`, and caches it for the life of the
 * session's Durable Object. The key is never returned to the model.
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
      key = this.exchange(environment);
      this.keys.set(cacheKey, key);
      // Don't cache failures: the next call should retry.
      key.catch(() => this.keys.delete(cacheKey));
    }
    return key;
  }

  /** Drops a cached key, e.g. after the public API rejects it. */
  forget(environment: string | undefined): void {
    this.keys.delete(environment ?? "");
  }

  private async exchange(environment: string | undefined): Promise<string> {
    const url = new URL(`${this.config.controlBaseUrl}/v1/api_keys/exchange`);
    appendQuery(url.searchParams, "type", "secret");
    if (environment !== undefined) appendQuery(url.searchParams, "environment", environment);

    const response = await fetch(url.toString(), {
      method: "POST",
      headers: await this.config.mapiHeaders(),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(
        `Could not get an API key for ${environment ? `environment "${environment}"` : "the default environment"} (${response.status})${detail ? `: ${detail.slice(0, 300)}` : ""}`,
      );
    }
    const body = (await response.json()) as { api_key?: unknown };
    if (typeof body.api_key !== "string" || !body.api_key) {
      throw new Error("API key exchange returned no key");
    }
    return body.api_key;
  }
}
