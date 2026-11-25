import * as Sentry from "@sentry/cloudflare";

import { NoKnockAccountError } from "./authkit-token";
import { CORS_HEADERS, preflightResponse } from "./cors";
import { buildMcpServer } from "./knock-mcp";
import { createMcpApiHandler, MCP_ROUTE, signInAgain } from "./mcp-handler";
import { OPENAI_APPS_CHALLENGE_PATH, openaiAppsChallengeResponse } from "./openai-apps-challenge";
import { canonicalMcpResource, withCanonicalMcpResource } from "./mcp-resource";
import { sentryConfig, shouldCaptureOAuthProviderError } from "./sentry";
import { resolveKnockServiceToken } from "./service-token";
import { parseUrlConfig } from "./session-config";

export { KnockMCP } from "./legacy-session";

// The cloudflare:workers env export is typed Cloudflare.Env, which CI's
// `wrangler types` generates without .dev.vars-only bindings like DEV_ORIGIN.
// Cast to our global Env, which src/env.d.ts patches with those bindings.
const origin = (env as Env).DEV_ORIGIN || "https://mcp.knock.app";

const mcpHandler = createMcpApiHandler(buildMcpServer);

/**
 * Tool settings (toolsets, tools, exclude_tools, readonly, mode) come from
 * the MCP URL or headers, for OAuth and service-token sessions alike. Carry
 * them in props so each request's server is built with them.
 */
const apiHandler = {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const props = (ctx as ExecutionContext & { props?: Record<string, unknown> }).props;
    if (props && typeof props === "object") {
      props.mcpConfig = parseUrlConfig(request);
    }
    return mcpHandler.fetch(request, env, ctx);
  },
};

const provider = new OAuthProvider({
  apiRoute: MCP_ROUTE,
  apiHandler: apiHandler as any,
  defaultHandler: AuthHandler as any,
  authorizeEndpoint: "/authorize",
  tokenEndpoint: "/token",
  clientRegistrationEndpoint: "/register",
  clientIdMetadataDocumentEnabled: true,
  // RFC 9728: pins grants and access-token audiences to this exact
  // resource, and controls /.well-known/oauth-protected-resource.
  resourceMetadata: { resource: canonicalMcpResource(origin) },
  resolveExternalToken: async ({ token, env }) => {
    const resolved = await resolveKnockServiceToken(token, env);
    // 0.10+ rejects external bearers unless audience matches resourceMetadata.resource.
    return resolved ? { ...resolved, audience: canonicalMcpResource(origin) } : null;
  },
  // Surface errors the provider keeps generic on the wire, e.g. CIMD
  // metadata fetch failures at the token endpoint (internal.category
  // "client-id-metadata-document"). Expected client 4xxs (invalid_grant,
  // invalid_token, invalid_target) stay in Cloudflare logs only.
  onError(error) {
    const { code, description, status, internal } = error;
    const log = status >= 500 ? console.error : console.warn;
    log(`oauth-provider error: ${status} ${code} - ${description}`);

    if (!shouldCaptureOAuthProviderError(error)) {
      return;
    }

    Sentry.captureMessage(`oauth-provider error: ${code}`, {
      level: status >= 500 ? "error" : "warning",
      tags: { code, status, category: internal?.category },
      extra: { description, internal },
    });
  },
});

/**
 * A resource server only (RFC 9728). AuthKit at signin.knock.app is the
 * authorization server for every Knock site: MCP clients register, sign in and
 * refresh with it directly, and send its access token here as a bearer.
 * Requests for a site this deployment doesn't serve go to that site's
 * deployment (see site-forwarding.ts).
 */
const handler = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    const origin = requestOrigin(request, env);

    // CORS preflights carry no credentials, so answer them before any auth.
    if (request.method === "OPTIONS") {
      return preflightResponse();
    }

    if (url.pathname === OPENAI_APPS_CHALLENGE_PATH) {
      return openaiAppsChallengeResponse();
    }

    if (PROTECTED_RESOURCE_PATHS.includes(url.pathname)) {
      return protectedResourceMetadata(origin, env.KNOCK_AUTH_URL);
    }

    if (url.pathname === "/.well-known/oauth-authorization-server") {
      return authorizationServerMetadata(env.KNOCK_AUTH_URL);
    }

    if (url.pathname !== MCP_ROUTE) {
      return new Response("Not found", { status: 404 });
    }

    return routeMcpRequest(request, env, {
      authenticate: () => authenticateMcpRequest(request, env, canonicalMcpResource(origin)),
      serve: (props) => mcpApiHandler.fetch(request, env, Object.assign(ctx, { props })),
      signIn: () => signInAgain(origin, "Sign in to Knock to use this MCP server."),
      unavailable: authUnavailable,
    });
  },
} satisfies ExportedHandler<Env>;

/**
 * Answers a request whose token couldn't be used for a reason signing in again
 * won't fix as-is: a token without a usable account (403), or an outage while
 * checking it (503), which clients retry instead of dropping their tokens.
 */
function authUnavailable(error: unknown): Response {
  const [status, code, message] =
    error instanceof NoKnockAccountError
      ? [403, -32001, error.message]
      : [503, -32603, "Knock sign-in is unavailable right now. Try again shortly."];
  if (status === 503) Sentry.captureException(error);
  return Response.json(
    { jsonrpc: "2.0", error: { code, message }, id: null },
    { status, headers: { ...CORS_HEADERS, ...(status === 503 ? { "Retry-After": "5" } : {}) } },
  );
}

export default Sentry.withSentry(sentryConfig, handler);
