import { env } from "cloudflare:workers";
import * as Sentry from "@sentry/cloudflare";

import { buildMcpServer } from "./knock-mcp";
import { createMcpApiHandler, MCP_ROUTE, signInAgain } from "./mcp-handler";
import { OPENAI_APPS_CHALLENGE_PATH, openaiAppsChallengeResponse } from "./openai-apps-challenge";
import {
  PROTECTED_RESOURCE_PATHS,
  authorizationServerMetadata,
  canonicalMcpResource,
  protectedResourceMetadata,
} from "./protected-resource";
import { authenticateMcpRequest } from "./request-auth";
import { sentryConfig } from "./sentry";

export { KnockMCP } from "./legacy-session";

// The cloudflare:workers env export is typed Cloudflare.Env, which CI's
// `wrangler types` generates without .dev.vars-only bindings like DEV_ORIGIN.
// Cast to our global Env, which src/env.d.ts patches with those bindings.
const origin = (env as Env).DEV_ORIGIN || "https://mcp.knock.app";

const mcpApiHandler = createMcpApiHandler(buildMcpServer);

/**
 * A resource server only (RFC 9728). AuthKit at signin.knock.app is the
 * authorization server for every Knock site: MCP clients register, sign in and
 * refresh with it directly, and send its access token here as a bearer.
 */
const handler = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);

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

    // CORS preflight carries no credentials; the MCP handler answers it.
    if (request.method === "OPTIONS") {
      return mcpApiHandler.fetch(request, env, ctx);
    }

    const props = await authenticateMcpRequest(request, env, canonicalMcpResource(origin));
    if (!props) {
      return signInAgain(origin, "Sign in to Knock to use this MCP server.");
    }

    return mcpApiHandler.fetch(request, env, Object.assign(ctx, { props }));
  },
} satisfies ExportedHandler<Env>;

export default Sentry.withSentry(sentryConfig, handler);
