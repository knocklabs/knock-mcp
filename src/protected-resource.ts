import { authKitIssuer } from "./authkit-token";
import { CORS_HEADERS } from "./cors";
import { MCP_ROUTE } from "./mcp-handler";

/** RFC 9728 metadata paths: the root, and the path-suffixed form for the `/mcp` resource. */
export const PROTECTED_RESOURCE_PATHS = [
  "/.well-known/oauth-protected-resource",
  `/.well-known/oauth-protected-resource${MCP_ROUTE}`,
];

/** Canonical MCP resource identifier (RFC 9728) for this worker. */
export function canonicalMcpResource(origin: string): string {
  return `${origin.replace(/\/$/, "")}${MCP_ROUTE}`;
}

/**
 * Protected resource metadata: this worker is a resource server and AuthKit
 * (signin.knock.app) is its only authorization server, for every Knock site.
 */
export function protectedResourceMetadata(origin: string, authUrl: string): Response {
  return Response.json(
    {
      resource: canonicalMcpResource(origin),
      authorization_servers: [authKitIssuer(authUrl)],
      bearer_methods_supported: ["header"],
      resource_name: "Knock",
      resource_documentation: "https://docs.knock.app/developer-tools/mcp-server",
    },
    { headers: CORS_HEADERS },
  );
}

/**
 * Clients from before RFC 9728 look for authorization server metadata on the
 * MCP origin itself. Serve AuthKit's, so they still find signin.knock.app.
 */
export async function authorizationServerMetadata(authUrl: string): Promise<Response> {
  let upstream: Response;
  try {
    upstream = await fetch(`${authKitIssuer(authUrl)}/.well-known/oauth-authorization-server`);
  } catch (error) {
    console.warn("AuthKit metadata fetch failed", error);
    return new Response("AuthKit metadata unavailable", { status: 502, headers: CORS_HEADERS });
  }
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": upstream.headers.get("Content-Type") ?? "application/json",
      // Only cache a good answer, so a brief AuthKit outage doesn't stick.
      "Cache-Control": upstream.ok ? "public, max-age=3600" : "no-store",
    },
  });
}
