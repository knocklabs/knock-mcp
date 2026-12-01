import * as Sentry from "@sentry/cloudflare";

import { NoKnockAccountError } from "./authkit-token";
import { CORS_HEADERS, preflightResponse } from "./cors";
import { buildMcpServer } from "./knock-mcp";
import { createMcpApiHandler, MCP_ROUTE, signInAgain } from "./mcp-handler";
import { OPENAI_APPS_CHALLENGE_PATH, openaiAppsChallengeResponse } from "./openai-apps-challenge";
import {
  PROTECTED_RESOURCE_PATHS,
  authorizationServerMetadata,
  canonicalMcpResource,
  protectedResourceMetadata,
} from "./protected-resource";
import { authenticateMcpRequest, bearerToken } from "./request-auth";
import { sentryConfig } from "./sentry";
import { isKnockServiceToken } from "./service-token";
import {
  forwardToSite,
  requestOrigin,
  serviceTokenFallbackWorker,
  siteToForward,
} from "./site-forwarding";

export { KnockMCP } from "./legacy-session";

const mcpApiHandler = createMcpApiHandler(buildMcpServer);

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

    const token = bearerToken(request);
    const site = token ? siteToForward(token, env) : undefined;
    if (site) return forwardToSite(request, env, site);

    let props;
    try {
      props = await authenticateMcpRequest(request, env, canonicalMcpResource(origin));
    } catch (error) {
      return authUnavailable(error);
    }
    if (!props) {
      const fallback = token && isKnockServiceToken(token) && serviceTokenFallbackWorker(env);
      if (fallback) return fallback.fetch(request);
      return signInAgain(origin, "Sign in to Knock to use this MCP server.");
    }

    return mcpApiHandler.fetch(request, env, Object.assign(ctx, { props }));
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
