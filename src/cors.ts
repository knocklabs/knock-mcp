/**
 * CORS for browser MCP clients. Every request carries a bearer token and none
 * uses cookies, so any origin is allowed. WWW-Authenticate is exposed so a
 * browser client can read resource_metadata from a 401 and find AuthKit.
 */
export const CORS_HEADERS: Readonly<Record<string, string>> = Object.freeze({
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Authorization, mcp-session-id, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Last-Event-ID",
  "Access-Control-Expose-Headers": "mcp-session-id, WWW-Authenticate",
  "Access-Control-Max-Age": "86400",
});

/** Answers a CORS preflight, which carries no credentials. */
export function preflightResponse(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
