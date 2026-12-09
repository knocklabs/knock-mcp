import type { ServerContext } from "@modelcontextprotocol/server";
import * as Sentry from "@sentry/cloudflare";
import { z } from "zod";

import { keepAlive } from "../keep-alive";
import { handwritten, type HandwrittenTool } from "../tools/types";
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

Prefer this tool when creating or updating those resources in a Knock account, especially for multi-step edits: the hosted agent has full account context and usually needs fewer tokens than calling the API tools one by one. Use the API tools (such as list_workflows or upsert_workflow) when you need a specific call, or when the user asks to use the API.

For analytics questions, the Knock agent can return high-level message and engagement data. Those queries are not available through the API tools.

Pass the user's request verbatim in prompt. Do not reinterpret or shorten it.

This tool waits up to ~45 seconds, then returns a consolidated result. Read the Status line in the response:
- Status: complete — the run finished; use the agent response and modified resources.
- Status: error — the run failed; read the Error line.
- Status: running — the run is still going; save the Session ID and poll with get_knock_agent until Status is complete or error.

Cancelling this call may leave the run going. To stop it, call stop_knock_agent with the Session ID.

Agents can support follow-up runs by passing in the returned session_id. Use a follow-up run only for related edits or questions about a resource you just modified. Otherwise, use the Management API or start a new agent session.`;

// Control runs the agent in Ask mode for a read-only consent grant, so it can only answer questions.
const READ_ONLY_NOTE = `

This session is read-only, so the Knock agent runs in Ask mode: it can inspect resources and answer questions, but it can't create, update, commit, or promote anything.`;

const GET_KNOCK_AGENT_DESCRIPTION = `Poll an in-progress Knock agent session and return a consolidated result (agent text, tool calls, modified resources, and a Status line).

When to use:
- After start_knock_agent returns Status: running.
- When resuming after an MCP disconnect (you still have the session_id).

How to use:
1. Call with the session_id from start_knock_agent (or a prior get_knock_agent).
2. Read the Status line in the tool result — you do not parse raw events; the server consolidates them for you.
3. If Status is running, wait a few seconds and call get_knock_agent again with the same session_id.
4. If Status is complete, the run succeeded — use the agent response.
5. If Status is error, the run failed — read the Error line.

The Knock agent keeps running on the backend between your polls; each call is short-lived.`;

const STOP_KNOCK_AGENT_DESCRIPTION = `Stop a Knock agent session's current run, for example when the user changes their mind. Changes the run already made are kept; the session can take follow-up runs afterwards.`;

/**
 * Aborts when the client cancels the call. Only 2026-07-28 says a dropped
 * connection is a cancellation; on older protocols it isn't, so there the run
 * carries on and stop_knock_agent ends it.
 */
function cancelSignal(ctx: ServerContext): AbortSignal | undefined {
  return ctx.mcpReq.envelope ? ctx.mcpReq.signal : undefined;
}

export const AGENT_TOOLSET = "agent";

/** The Knock agent tools for one request. */
export function knockAgentTools(env: Env, props: Props): HandwrittenTool[] {
  return [
    handwritten({
      name: "start_knock_agent",
      toolset: AGENT_TOOLSET,
      title: "Start Knock agent",
      description: props.readOnlyGrant
        ? START_KNOCK_AGENT_DESCRIPTION + READ_ONLY_NOTE
        : START_KNOCK_AGENT_DESCRIPTION,
      schema: z.object({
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
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: true,
      },
      run: async ({ prompt, session_id: sessionId }, ctx) => {
        Sentry.setTag("knock.tool", "start_knock_agent");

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
    }),
    handwritten({
      name: "get_knock_agent",
      toolset: AGENT_TOOLSET,
      title: "Get Knock agent status",
      description: GET_KNOCK_AGENT_DESCRIPTION,
      schema: z.object({
        session_id: z.string().uuid().describe("Agent session ID from start_knock_agent"),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
      run: async ({ session_id: sessionId }) => {
        Sentry.setTag("knock.tool", "get_knock_agent");

        return await runKnockAgentTool(() =>
          streamAgentSessionOnce({
            env,
            props,
            sessionId,
          }),
        );
      },
    }),
    handwritten({
      name: "stop_knock_agent",
      toolset: AGENT_TOOLSET,
      title: "Stop Knock agent",
      description: STOP_KNOCK_AGENT_DESCRIPTION,
      schema: z.object({
        session_id: z.string().uuid().describe("Agent session ID from start_knock_agent"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
      run: async ({ session_id: sessionId }) => {
        Sentry.setTag("knock.tool", "stop_knock_agent");
        return stopAgentMcpToolResponse(
          await requestAgentStop(env, props, sessionId),
          "get_knock_agent",
        );
      },
    }),
  ];
}
