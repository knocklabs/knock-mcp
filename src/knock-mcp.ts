import type { McpServer } from "@modelcontextprotocol/server";

import { buildKnockServer } from "./build-server";
import type { BuildServerInput } from "./mcp-handler";
import { instrumentPostHogMcp } from "./posthog";

/** Builds the MCP server for one request, with analytics around its tools. */
export function buildMcpServer({ env, props, waitUntil }: BuildServerInput): McpServer {
  return buildKnockServer({
    env,
    props,
    instrument: (built, hooks) => ({
      collectsFeedback: instrumentPostHogMcp(built, env, props, waitUntil, hooks) !== undefined,
    }),
  }).server;
}
