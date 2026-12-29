import type { CallToolResult, McpServer, ServerContext } from "@modelcontextprotocol/server";
import * as Sentry from "@sentry/cloudflare";
import { z } from "zod";

import { keepAlive } from "../keep-alive";
import type { Props } from "../types";
import { createStartStreamBudgetController } from "./abort";
import { toAgentNetworkError } from "./errors";
import {
  runKnockAgentTool,
  stopAgentMcpToolResponse,
  toAgentMcpToolResponse,
} from "./mcp-response";
import { knockAgentProgressHandler } from "./progress";
import {
  DEFAULT_START_STREAM_BUDGET_MS,
  requestAgentStop,
  startAgentRun,
  streamAgentSessionOnce,
} from "./stream";
import {
  clientSupportsTasks,
  createTaskResult,
  registerAgentTaskHandlers,
  TASK_START_BUDGET_MS,
} from "./tasks";
import { MAX_AGENT_PROMPT_CHARS } from "./validation";
import { Result } from "better-result";

const START_KNOCK_AGENT_DESCRIPTION = `Use Knock's hosted agent to create and update workflows, broadcasts, guides, email layouts, partials, and translations.

Prefer this tool when creating or updating those resources in a Knock account — the hosted agent has full account context and usually needs fewer tokens than calling the Management API directly. Use the Management API tools (such as \`get_workflow\` and \`upsert_workflow\`, or \`exec\` in exec mode) when you need a specific API call, or when the user asks to use the API.

{{ANALYTICS}}

Pass the user's request verbatim in prompt. Do not reinterpret or shorten it.

This tool waits up to ~45 seconds, then returns a consolidated result. Read the Status line in the response:
- Status: complete — the run finished; use the agent response and modified resources.
- Status: error — the run failed; read the Error line.
- Status: running — the run is still going; save the Session ID and poll with get_agent_session until Status is complete or error.

Cancelling this call may leave the run going. To stop it, call stop_agent_session with the Session ID.

Agents can support follow-up runs by passing in the returned session_id. Use a follow-up run only for related edits or questions about a resource you just modified. Otherwise, use the Management API or start a new agent session.`;

// Control runs the agent in Ask mode for a read-only consent grant, so it can only answer questions.
const READ_ONLY_NOTE = `

This session is read-only, so the Knock agent runs in Ask mode: it can inspect resources and answer questions, but it can't create, update, commit, or promote anything.`;

const ANALYTICS_WITH_TOOL =
  "For questions about message volume, delivery, engagement or how a workflow, broadcast or guide is performing, use analytics_query instead.";
const ANALYTICS_WITHOUT_TOOL =
  "For analytics questions, use the Management API analytics tools (get_message_analytics, get_workflow_analytics, get_broadcast_analytics, get_guide_analytics, get_channel_analytics) when the session has them. The Knock agent can also return high-level message and engagement data.";

/**
 * What the agent can answer from an MCP run. Matches the control agent's
 * `analytics` skill (`knock analytics messages`) and `goals` reporting; the
 * `analytics-query` skill (custom SQL) is limited to dashboard runs, so
 * funnels and step- or branch-level breakdowns aren't promised here.
 */
const ANALYTICS_QUERY_DESCRIPTION = `Answer questions about how Knock messages are performing: message volume, delivery and engagement for workflows, broadcasts and guides, and goal completions. Knock's hosted agent queries Knock's message analytics and answers in plain language. When the session has the Management API analytics tools (get_message_analytics, get_workflow_analytics, get_broadcast_analytics, get_guide_analytics, get_channel_analytics), prefer them for counts: they return exact figures without an agent run. Use this tool for goal completions, or when those tools aren't available.

Questions it answers well:
- How many messages did the welcome workflow send last week, and how many were delivered?
- How is the product-launch broadcast performing? What share of its emails were read or clicked?
- How many people saw, interacted with or dismissed the onboarding-banner guide?
- Compare email and push delivery for order-shipped over the last 30 days.
- Which channels had the most bounced or undelivered messages this month?
- How many completions did the activation goal get, and how many were attributed to a workflow?

What it can measure: message counts over a time range (default: the last 14 days, capped at the account's data retention), for one workflow, broadcast or guide or the whole environment, filtered by tenant, channel or channel type (email, in_app_feed, push, sms, chat, in_app_guide), and broken down by delivery status (sent, delivered, undelivered, not_sent, bounced) or engagement status (seen, read, archived, interacted, link_clicked). Goal reporting covers completions and attributed completions.

Not for: why one message or workflow run failed (use the message and workflow run tools), or changing anything (use start_agent_session or the Management API tools).

How to ask: pass the user's question in question, in plain language, with the workflow, broadcast or guide key and the time range if the user gave them. Pass environment: analytics only cover the environment you ask about, and live traffic is usually in "production". Ask one question per call; for a follow-up about the same results ("now by channel"), pass the returned session_id.

Reading the answer: counts are aggregate event totals and approximate. A message can be seen, read and clicked, so engagement counts overlap and don't add up to the total, and data can be up to about an hour old. Say "about" when reporting them unless the user needs exact figures. The user's Knock role needs analytics access; if the answer says it doesn't, tell the user.

This tool waits up to ~45 seconds, then returns the agent's answer with a Status line:
- Status: complete: use the agent response.
- Status: error: read the Error line.
- Status: running: save the Session ID and poll get_agent_session until Status is complete or error, or stop it with stop_agent_session.`;

/**
 * Framing sent ahead of an analytics question. The run uses the agent's
 * default mode, because Ask mode's allowlist leaves out the bash tool the
 * analytics skills run in; this asks it to only read.
 */
export const ANALYTICS_PROMPT_PREFIX = `Answer this analytics question about message performance. Load skill("analytics-query"), or skill("analytics") if it isn't listed, and skill("goals") for goal reporting. Only read data: don't create, update, commit, promote or test anything, even if the question asks you to.

Question: `;

const MAX_ANALYTICS_QUESTION_CHARS = MAX_AGENT_PROMPT_CHARS - ANALYTICS_PROMPT_PREFIX.length;

const GET_KNOCK_AGENT_DESCRIPTION = `Poll an in-progress Knock agent session and return a consolidated result (agent text, tool calls, modified resources, and a Status line).

When to use:
- After start_agent_session or analytics_query returns Status: running.
- When resuming after an MCP disconnect (you still have the session_id).

How to use:
1. Call with the session_id from start_agent_session or analytics_query (or a prior get_agent_session).
2. Read the Status line in the tool result — you do not parse raw events; the server consolidates them for you.
3. If Status is running, wait a few seconds and call get_agent_session again with the same session_id.
4. If Status is complete, the run succeeded — use the agent response.
5. If Status is error, the run failed — read the Error line.

The Knock agent keeps running on the backend between your polls; each call is short-lived.`;

const STOP_KNOCK_AGENT_DESCRIPTION = `Stop a Knock agent session's current run, for example when the user changes their mind. Changes the run already made are kept; the session can take follow-up runs afterwards.`;

export const KNOCK_AGENT_TOOL_NAMES = [
  "start_agent_session",
  "analytics_query",
  "get_agent_session",
  "stop_agent_session",
] as const;

/**
 * Aborts when the client cancels the call. Only 2026-07-28 says a dropped
 * connection is a cancellation; on older protocols it isn't, so there the run
 * carries on and stop_agent_session ends it.
 */
function cancelSignal(ctx: ServerContext): AbortSignal | undefined {
  return ctx.mcpReq.envelope ? ctx.mcpReq.signal : undefined;
}

/** Registers the Knock agent tools in `names` (readonly sessions drop the ones that start runs). */
export function registerKnockAgentTools(
  server: McpServer,
  env: Env,
  props: Props,
  names: ReadonlySet<string> = new Set(KNOCK_AGENT_TOOL_NAMES),
): void {
  const registerTool = ((name: string, ...rest: unknown[]) =>
    names.has(name)
      ? (server.registerTool as (...args: unknown[]) => unknown).call(server, name, ...rest)
      : undefined) as typeof server.registerTool;

  /**
   * Starts a run and waits for it within the start budget (start_agent_session, analytics_query).
   * A client with the Tasks extension gets a task after a short wait instead, and follows the run
   * with tasks/get; others get Status: running after the full budget and poll get_agent_session.
   */
  const startRun = async (
    run: { prompt: string; sessionId?: string; environment?: string },
    ctx: ServerContext,
  ) => {
    const asTask = clientSupportsTasks(ctx);
    const createdAt = new Date();
    const {
      controller,
      getAbortReason,
      clear: clearBudget,
    } = createStartStreamBudgetController(
      asTask ? TASK_START_BUDGET_MS : DEFAULT_START_STREAM_BUDGET_MS,
      cancelSignal(ctx),
    );
    try {
      // Kept alive so that a cancelled call still gets to stop its run.
      const result = await keepAlive(
        Result.tryPromise(() =>
          startAgentRun({
            env,
            props,
            ...run,
            onProgress: knockAgentProgressHandler(ctx),
            signal: controller.signal,
            getAbortReason,
          }),
        ),
      );
      if (Result.isError(result)) {
        return toAgentMcpToolResponse(Result.err(toAgentNetworkError(result.error)));
      }
      const outcome = result.value;
      if (asTask && Result.isOk(outcome) && outcome.value.status === "running") {
        // The SDK types tools/call results as CallToolResult, and adds an empty `content` to this
        // one on the way out; clients tell a task apart by its resultType.
        return createTaskResult(outcome.value, createdAt) as unknown as CallToolResult;
      }
      return toAgentMcpToolResponse(outcome);
    } finally {
      clearBudget();
    }
  };

  registerTool(
    "start_agent_session",
    {
      title: "Start Knock agent",
      description:
        START_KNOCK_AGENT_DESCRIPTION.replace(
          "{{ANALYTICS}}",
          names.has("analytics_query") ? ANALYTICS_WITH_TOOL : ANALYTICS_WITHOUT_TOOL,
        ) + (props.readOnlyTools ? READ_ONLY_NOTE : ""),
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
    async ({ prompt, session_id: sessionId }, ctx: ServerContext) => {
      Sentry.setTag("knock.tool", "start_agent_session");
      return startRun({ prompt, sessionId }, ctx);
    },
  );

  registerTool(
    "analytics_query",
    {
      title: "Ask Knock analytics",
      description: ANALYTICS_QUERY_DESCRIPTION,
      inputSchema: z.object({
        question: z
          .string()
          .trim()
          .min(1, "question can't be blank")
          .max(MAX_ANALYTICS_QUESTION_CHARS)
          .describe(
            'The analytics question in plain language, e.g. "How many emails did the welcome workflow deliver last week?"',
          ),
        environment: z
          .string()
          .optional()
          .describe(
            'Environment slug whose data to query, e.g. "production". Defaults to the agent\'s default environment.',
          ),
        session_id: z
          .string()
          .uuid()
          .optional()
          .describe("Session ID from an earlier analytics_query, for a follow-up question"),
      }),
      // Not read-only: the run uses the agent's default mode (see ANALYTICS_PROMPT_PREFIX).
      annotations: {
        title: "Ask Knock analytics",
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: true,
      },
    },
    async ({ question, environment, session_id: sessionId }, ctx: ServerContext) => {
      Sentry.setTag("knock.tool", "analytics_query");
      return startRun(
        { prompt: `${ANALYTICS_PROMPT_PREFIX}${question}`, sessionId, environment },
        ctx,
      );
    },
  );

  registerTool(
    "get_agent_session",
    {
      title: "Get Knock agent status",
      description: GET_KNOCK_AGENT_DESCRIPTION,
      inputSchema: z.object({
        session_id: z.string().uuid().describe("Agent session ID from start_agent_session"),
      }),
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

  registerTool(
    "stop_agent_session",
    {
      title: "Stop Knock agent",
      description: STOP_KNOCK_AGENT_DESCRIPTION,
      inputSchema: z.object({
        session_id: z.string().uuid().describe("Agent session ID from start_agent_session"),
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
      Sentry.setTag("knock.tool", "stop_agent_session");
      return stopAgentMcpToolResponse(
        await requestAgentStop(env, props, sessionId),
        "get_agent_session",
      );
    },
  );

  if (names.has("start_agent_session") || names.has("analytics_query")) {
    registerAgentTaskHandlers(server, env, props);
  }
}
