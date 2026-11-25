import { McpAgent } from "agents/mcp";

import { buildKnockServer } from "./build-server";
import { instrumentPostHogMcp } from "./posthog";
import { applySessionSentryContext, requireSessionAuth } from "./session-auth";
import type { Props } from "./types";

type AgentServer = McpAgent<Env, Record<string, never>, Props>["server"];

export class KnockMCP extends McpAgent<Env, Record<string, never>, Props> {
  // Built in init(): the tool list and instructions depend on this session's settings.
  server!: AgentServer;

  instrumentPostHogMcp(server, env, props, waitUntil);

    applySessionSentryContext(props);

    const { server } = buildKnockServer({
      env: this.env,
      props,
      instrument: (built, hooks) => {
        const posthog = instrumentPostHogMcp(
          built,
          this.env,
          props,
          (promise) => this.ctx.waitUntil(promise),
          hooks,
        );
        return { collectsFeedback: posthog !== undefined };
      },
    });
    // `agents` bundles its own copy of the MCP SDK, so the two McpServer types differ nominally.
    this.server = server as unknown as AgentServer;
  }

  answerUnknownTools(server);
  // Last, so analytics wraps the final handlers and sees calls to unknown tools too.
  instrumentPostHogMcp(server, env, props, waitUntil);
  return server;
}
