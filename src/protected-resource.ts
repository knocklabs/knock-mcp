import { authKitIssuer } from "./authkit-token";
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
    { headers: { "Access-Control-Allow-Origin": "*" } },
  );
}

/**
 * Clients from before RFC 9728 look for authorization server metadata on the
 * MCP origin itself. Serve AuthKit's, so they still find signin.knock.app.
 */
export async function authorizationServerMetadata(authUrl: string): Promise<Response> {
  const upstream = await fetch(`${authKitIssuer(authUrl)}/.well-known/oauth-authorization-server`);
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("Content-Type") ?? "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
