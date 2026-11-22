import type { McpServer, ServerContext } from "@modelcontextprotocol/server";
import * as Sentry from "@sentry/cloudflare";
import { z } from "zod";

import { keepAlive } from "../keep-alive";
import type { Props } from "../types";
import { createStartStreamBudgetController } from "./abort";
import { runKnockAgentTool, stopAgentMcpToolResponse } from "./mcp-response";
import { knockAgentProgressHandler } from "./progress";
import {
  DEFAULT_START_STREAM_BUDGET_MS,
  requestAgentStop,
  startAgentRun,
  streamAgentSessionOnce,
} from "./stream";
import { MAX_AGENT_PROMPT_CHARS } from "./validation";

const START_KNOCK_AGENT_DESCRIPTION = `Use Knock's hosted agent to create and update workflows, broadcasts, guides, email layouts, partials, and translations.

Prefer this tool when creating or updating those resources in a Knock account — the hosted agent has full account context and usually needs fewer tokens than calling the Management API directly. Use the Management API tools (such as \`get_workflow\` and \`upsert_workflow\`, or \`exec_read\` / \`exec_write\` in exec mode) when you need a specific API call, or when the user asks to use the API.

For analytics questions, the Knock agent can return high-level message and engagement data. Those queries are not available through the Management API.

Pass the user's request verbatim in prompt. Do not reinterpret or shorten it.

This tool waits up to ~45 seconds, then returns a consolidated result. Read the Status line in the response:
- Status: complete — the run finished; use the agent response and modified resources.
- Status: error — the run failed; read the Error line.
- Status: running — the run is still going; save the Session ID and poll with get_agent_session until Status is complete or error.

Cancelling this call may leave the run going. To stop it, call stop_knock_agent with the Session ID.

Agents can support follow-up runs by passing in the returned session_id. Use a follow-up run only for related edits or questions about a resource you just modified. Otherwise, use the Management API or start a new agent session.`;

// Control runs the agent in Ask mode for a read-only consent grant, so it can only answer questions.
const READ_ONLY_NOTE = `

This session is read-only, so the Knock agent runs in Ask mode: it can inspect resources and answer questions, but it can't create, update, commit, or promote anything.`;

const GET_KNOCK_AGENT_DESCRIPTION = `Poll an in-progress Knock agent session and return a consolidated result (agent text, tool calls, modified resources, and a Status line).

When to use:
- After start_agent_session returns Status: running.
- When resuming after an MCP disconnect (you still have the session_id).

How to use:
1. Call with the session_id from start_agent_session (or a prior get_agent_session).
2. Read the Status line in the tool result — you do not parse raw events; the server consolidates them for you.
3. If Status is running, wait a few seconds and call get_agent_session again with the same session_id.
4. If Status is complete, the run succeeded — use the agent response.
5. If Status is error, the run failed — read the Error line.

The Knock agent keeps running on the backend between your polls; each call is short-lived.`;

/** Registers the Knock agent tools in `names` (readonly sessions drop start_agent_session). */
export function registerKnockAgentTools(
  server: McpServer,
  env: Env,
  props: Props,
  names: ReadonlySet<string> = new Set(["start_agent_session", "get_agent_session"]),
): void {
  const registerTool = ((name: string, ...rest: unknown[]) =>
    names.has(name)
      ? (server.registerTool as (...args: unknown[]) => unknown).call(server, name, ...rest)
      : undefined) as typeof server.registerTool;

  registerTool(
    "start_agent_session",
    {
      title: "Start Knock agent",
      description: props.readOnlyTools
        ? START_KNOCK_AGENT_DESCRIPTION + READ_ONLY_NOTE
        : START_KNOCK_AGENT_DESCRIPTION,
      inputSchema: z.object({
        prompt: z
          .string()
          .max(MAX_AGENT_PROMPT_CHARS)
          .describe("The user's full request, passed verbatim to the Knock agent"),
        session_id: z
          .string()
          .uuid()
          .optional()
          .describe("Existing agent session ID for follow-up runs"),
      }),
      // Claude Connectors Directory checks annotations.title (not only top-level title).
      annotations: {
        title: "Start Knock agent",
        readOnlyHint: false,
        destructiveHint: true,
        openWorldHint: true,
      },
    },
    async (
      { prompt, session_id: sessionId },
      extra: RequestHandlerExtra<ServerRequest, ServerNotification>,
    ) => {
      Sentry.setTag("knock.tool", "start_agent_session");

      const {
        controller,
        getAbortReason,
        clear: clearBudget,
      } = createStartStreamBudgetController(DEFAULT_START_STREAM_BUDGET_MS, cancelSignal(ctx));

      try {
        // Kept alive so that a cancelled call still gets to stop its run.
        return await keepAlive(
          runKnockAgentTool(() =>
            startAgentRun({
              env,
              props,
              prompt,
              sessionId,
              onProgress: knockAgentProgressHandler(ctx),
              signal: controller.signal,
              getAbortReason,
            }),
          ),
        );
      } finally {
        clearBudget();
      }
    },
  );

  registerTool(
    "get_agent_session",
    {
      title: "Get Knock agent status",
      description: GET_KNOCK_AGENT_DESCRIPTION,
      inputSchema: {
        session_id: z
          .string()
          .uuid()
          .describe("Agent session ID from start_agent_session"),
      },
      annotations: {
        title: "Get Knock agent status",
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: true,
      },
    },
    async ({ session_id: sessionId }) => {
      Sentry.setTag("knock.tool", "get_agent_session");

      return await runKnockAgentTool(() =>
        streamAgentSessionOnce({
          env,
          props,
          sessionId,
        }),
      );
    },
  );

  server.registerTool(
    "stop_knock_agent",
    {
      title: "Stop Knock agent",
      description: STOP_KNOCK_AGENT_DESCRIPTION,
      inputSchema: z.object({
        session_id: z.string().uuid().describe("Agent session ID from start_knock_agent"),
      }),
      annotations: {
        title: "Stop Knock agent",
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ session_id: sessionId }) => {
      Sentry.setTag("knock.tool", "stop_knock_agent");
      return stopAgentMcpToolResponse(
        await requestAgentStop(env, props, sessionId),
        "get_knock_agent",
      );
    },
  );
}
