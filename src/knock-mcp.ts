import { McpServer } from "@modelcontextprotocol/server";
import * as Sentry from "@sentry/cloudflare";

import { KNOCK_MCP_SERVER_VERSION } from "./mcp-server-version";
import type { BuildServerInput } from "./mcp-handler";
import { instrumentPostHogMcp } from "./posthog";
import { buildRegistry } from "./registry";
import { resolveSessionConfig } from "./session-config";

/**
 * Builds the MCP server for one request: the tools its URL settings select,
 * one per Management API and public API operation plus the hand-written
 * tools, with analytics around them.
 */
export function buildMcpServer({ env, props, request, waitUntil }: BuildServerInput): McpServer {
  const config = resolveSessionConfig(new URL(request.url), request.headers, {
    readOnlyGrant: props.readOnlyGrant,
  });
  Sentry.setTag("knock.tool_mode", config.mode);
  Sentry.setTag("knock.readonly", String(config.readonly));

  const registry = buildRegistry({ env, props, config });
  const server = Sentry.wrapMcpServerWithSentry(
    new McpServer(
      { name: "Knock", version: KNOCK_MCP_SERVER_VERSION },
      {
        // The tools can't change during a connection, so clients needn't listen for changes.
        capabilities: { tools: { listChanged: false } },
        instructions: registry.instructions,
      },
    ),
  );

  registry.install(server);
  // Last, so analytics wraps the final handlers and sees calls to unknown tools too.
  instrumentPostHogMcp(server, env, props, waitUntil);
  return server;
}
