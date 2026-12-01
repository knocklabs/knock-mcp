import type { KnockClientApplicationInfo } from "./knock-client-user-agent";

/** Where 2026-era clients put their `clientInfo` on every request. */
const CLIENT_INFO_META_KEY = "io.modelcontextprotocol/clientInfo";
const CACHE_KEY_PREFIX = "mcp-client-application:v1:";
const CACHE_TTL_SECONDS = 30 * 24 * 60 * 60;

type ClientApplicationKv = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
};

/**
 * Names the MCP client (Claude, Cursor, …) behind a request, for attribution.
 * Clients send `clientInfo` in `initialize` (2025 era) or in each request's
 * `_meta` (2026 era). The name is remembered per OAuth client id, so requests
 * that carry none still get it.
 */
export async function resolveClientApplication(
  request: Request,
  kv: ClientApplicationKv,
  clientId: string,
): Promise<KnockClientApplicationInfo | undefined> {
  const key = `${CACHE_KEY_PREFIX}${clientId}`;
  const sent = await clientInfoFromBody(request);
  const cached = await readCached(kv, key);

  if (sent && sent.name !== cached?.name) {
    try {
      await kv.put(key, JSON.stringify(sent), { expirationTtl: CACHE_TTL_SECONDS });
    } catch (error) {
      console.warn("MCP client application cache write failed", error);
    }
  }
  return sent ?? cached;
}

async function readCached(
  kv: ClientApplicationKv,
  key: string,
): Promise<KnockClientApplicationInfo | undefined> {
  try {
    const raw = await kv.get(key);
    return raw ? toApplication(JSON.parse(raw)) : undefined;
  } catch {
    return undefined;
  }
}

async function clientInfoFromBody(
  request: Request,
): Promise<KnockClientApplicationInfo | undefined> {
  if (request.method !== "POST") return undefined;
  let body: unknown;
  try {
    body = await request.clone().json();
  } catch {
    return undefined;
  }
  for (const message of Array.isArray(body) ? body : [body]) {
    const params = (message as { params?: Record<string, unknown> } | null)?.params;
    const meta = params?._meta as Record<string, unknown> | undefined;
    const application = toApplication(meta?.[CLIENT_INFO_META_KEY] ?? params?.clientInfo);
    if (application) return application;
  }
  return undefined;
}

function toApplication(value: unknown): KnockClientApplicationInfo | undefined {
  if (!value || typeof value !== "object") return undefined;
  const { name, title, websiteUrl, url } = value as Record<string, unknown>;
  const label = typeof title === "string" && title ? title : name;
  if (typeof label !== "string" || !label) return undefined;
  const link =
    typeof websiteUrl === "string" ? websiteUrl : typeof url === "string" ? url : undefined;
  return { name: label.slice(0, 100), ...(link ? { url: link } : {}) };
}
