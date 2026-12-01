import { keepAlive } from "./keep-alive";
import { getKnockControlBaseUrl, type KnockControlUrlEnv } from "./knock-control-url";
import type { KnockSiteId } from "./knock-sites";
import { sha256Hex } from "./sha256";

/**
 * Swaps the AuthKit token an MCP client sent for a short-lived control
 * credential (RFC 8693 token exchange). The MCP spec forbids passing a
 * client's token through to another API, so control never sees the client's
 * token as a bearer: only this worker, authenticated as a confidential OAuth
 * client (client_secret_basic), can trade one in, and only at the site that
 * owns the token's account.
 */
export const TOKEN_EXCHANGE_PATH = "/v1/oauth/token-exchange";

const TOKEN_EXCHANGE_GRANT = "urn:ietf:params:oauth:grant-type:token-exchange";
const ACCESS_TOKEN_TYPE = "urn:ietf:params:oauth:token-type:access_token";
const OAUTH_CLIENT_ID = "knock-mcp";

// Swap again a minute before control's credential expires, so a call never starts on one about to lapse.
const EXPIRY_BUFFER_SECONDS = 60;
// KV refuses expirationTtl under 60 seconds.
const MIN_KV_TTL_SECONDS = 60;
const CACHE_KEY_PREFIX = "control-credential:v1:";

export const CONTROL_CREDENTIAL_REJECTED =
  "Knock could not exchange this sign-in for an API credential; please re-authenticate.";

type CredentialKv = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
};

export type ControlCredentialEnv = KnockControlUrlEnv & {
  OAUTH_KV: CredentialKv;
  KNOCK_OAUTH_CLIENT_SECRET: string;
};

interface CachedCredential {
  accessToken: string;
  expiresAt: number; // unix seconds
}

const nowSeconds = () => Math.floor(Date.now() / 1000);

export async function getControlCredential(
  env: ControlCredentialEnv,
  input: { subjectToken: string; site?: KnockSiteId; clientId: string },
): Promise<string> {
  // Keyed by the subject token's hash, so a new AuthKit token always gets a new credential.
  const cacheKey = `${CACHE_KEY_PREFIX}${await sha256Hex(input.subjectToken)}`;
  const cached = await readCached(env.OAUTH_KV, cacheKey);
  if (cached) return cached.accessToken;

  const credential = await exchange(env, input);
  // Caching is an optimisation: finish the write even if the response goes out first.
  await keepAlive(writeCached(env.OAUTH_KV, cacheKey, credential));
  return credential.accessToken;
}

async function exchange(
  env: ControlCredentialEnv,
  input: { subjectToken: string; site?: KnockSiteId; clientId: string },
): Promise<CachedCredential> {
  const response = await fetch(`${getKnockControlBaseUrl(env, input.site)}${TOKEN_EXCHANGE_PATH}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: clientSecretBasic(OAUTH_CLIENT_ID, env.KNOCK_OAUTH_CLIENT_SECRET),
      "x-knock-client-id": input.clientId,
    },
    body: new URLSearchParams({
      grant_type: TOKEN_EXCHANGE_GRANT,
      subject_token: input.subjectToken,
      subject_token_type: ACCESS_TOKEN_TYPE,
      requested_token_type: ACCESS_TOKEN_TYPE,
    }),
  });

  // A rejected subject token means the user has to sign in again; anything else is an outage.
  if (response.status === 400 || response.status === 401 || response.status === 403) {
    await response.body?.cancel();
    throw new Error(CONTROL_CREDENTIAL_REJECTED);
  }
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`Knock token exchange failed (${response.status})`);
  }

  const body = (await response.json()) as { access_token?: unknown; expires_in?: unknown };
  if (typeof body.access_token !== "string" || typeof body.expires_in !== "number") {
    throw new Error("Knock token exchange failed (invalid response)");
  }
  return { accessToken: body.access_token, expiresAt: nowSeconds() + body.expires_in };
}

// RFC 6749 section 2.3.1: form-encode the client id and secret, then join them for Basic auth.
function clientSecretBasic(clientId: string, secret: string): string {
  const formEncode = (value: string) => new URLSearchParams({ v: value }).toString().slice(2);
  return `Basic ${btoa(`${formEncode(clientId)}:${formEncode(secret)}`)}`;
}

async function readCached(kv: CredentialKv, key: string): Promise<CachedCredential | null> {
  try {
    const raw = await kv.get(key);
    if (!raw) return null;
    const cached = JSON.parse(raw) as CachedCredential;
    return cached.expiresAt - nowSeconds() > EXPIRY_BUFFER_SECONDS ? cached : null;
  } catch {
    return null;
  }
}

async function writeCached(kv: CredentialKv, key: string, credential: CachedCredential) {
  const ttl = credential.expiresAt - nowSeconds() - EXPIRY_BUFFER_SECONDS;
  if (ttl < MIN_KV_TTL_SECONDS) return;
  try {
    await kv.put(key, JSON.stringify(credential), { expirationTtl: ttl });
  } catch (error) {
    console.warn("Control credential cache write failed", error);
  }
}
