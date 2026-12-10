import {
  ProtocolError,
  ProtocolErrorCode,
  type McpServer,
  type ServerContext,
} from "@modelcontextprotocol/server";
import * as Sentry from "@sentry/cloudflare";
import { Result } from "better-result";
import { z } from "zod";

import type { Props } from "../types";
import type { AgentError } from "./errors";
import type { AgentRunResult } from "./events";
import { formatAgentResult } from "./format";
import { requestAgentStop, streamAgentSessionOnce } from "./stream";
import { validateAgentSessionId } from "./validation";

/**
 * The MCP Tasks extension (2026-07-28): a tools/call can answer with a task
 * handle, and the client follows it with tasks/get and tasks/cancel instead of
 * the model polling get_agent_session. https://modelcontextprotocol.io/extensions/tasks
 *
 * A Knock agent run is already durable (control runs it, and the session's
 * event log replays it), so a task is just a name for a run: nothing is stored
 * here, and any isolate can answer for any task.
 */
export const TASKS_EXTENSION = "io.modelcontextprotocol/tasks";

/** How long a task-capable call waits for the run before handing back a task. */
export const TASK_START_BUDGET_MS = 3_000;

/** What clients are asked to wait between tasks/get calls. */
export const TASK_POLL_INTERVAL_MS = 5_000;

/** Control keeps agent sessions; this tells clients how long to count on a task. */
export const TASK_TTL_MS = 24 * 60 * 60 * 1000;

const MAX_STATUS_MESSAGE_CHARS = 280;

type TaskStatus = "working" | "completed" | "cancelled" | "failed";

type TaskFields = {
  taskId: string;
  status: TaskStatus;
  statusMessage?: string;
  createdAt: string;
  lastUpdatedAt: string;
  ttlMs: number | null;
  pollIntervalMs?: number;
  result?: Record<string, unknown>;
};

/** Whether this request's client declared the Tasks extension (only 2026-07-28 requests can). */
export function clientSupportsTasks(ctx: ServerContext): boolean {
  const envelope = ctx.mcpReq.envelope as Record<string, unknown> | undefined;
  const capabilities = envelope?.["io.modelcontextprotocol/clientCapabilities"] as
    | { extensions?: Record<string, unknown> }
    | undefined;
  return capabilities?.extensions?.[TASKS_EXTENSION] !== undefined;
}

/**
 * A task ID names the agent session and when the task began, so tasks/get can
 * report createdAt without storing anything. The session ID is a random UUID
 * that control only serves to its owner, which keeps task IDs unguessable and
 * bound to the caller.
 */
export function encodeTaskId(sessionId: string, createdAt: Date): string {
  return `${sessionId}.${createdAt.getTime().toString(36)}`;
}

export function decodeTaskId(taskId: string): { sessionId: string; createdAt: Date } | undefined {
  const [sessionId, created, ...rest] = taskId.split(".");
  if (rest.length || !sessionId || !created) return undefined;
  if (Result.isError(validateAgentSessionId(sessionId, { sessionId, runId: "" }))) return undefined;
  const ms = Number.parseInt(created, 36);
  if (!Number.isSafeInteger(ms) || ms <= 0) return undefined;
  return { sessionId, createdAt: new Date(ms) };
}

/** A short line on a running run, for the client to show while it waits. */
function statusMessage(result: AgentRunResult): string {
  const calls = result.toolCalls.length;
  const latest = result.text.split("\n").filter(Boolean).at(-1);
  const summary = latest
    ? latest
    : calls
      ? `The Knock agent has made ${calls} tool call${calls === 1 ? "" : "s"} so far.`
      : "The Knock agent is working on it.";
  return summary.length > MAX_STATUS_MESSAGE_CHARS
    ? `${summary.slice(0, MAX_STATUS_MESSAGE_CHARS - 1)}…`
    : summary;
}

/** The task for a run, in the state `result` reports it. */
export function agentTask(result: AgentRunResult, createdAt: Date, now = new Date()): TaskFields {
  const base = {
    taskId: encodeTaskId(result.sessionId, createdAt),
    createdAt: createdAt.toISOString(),
    lastUpdatedAt: now.toISOString(),
    ttlMs: TASK_TTL_MS,
  };
  switch (result.status) {
    case "running":
      return {
        ...base,
        status: "working",
        statusMessage: statusMessage(result),
        pollIntervalMs: TASK_POLL_INTERVAL_MS,
      };
    case "cancelled":
      return { ...base, status: "cancelled", statusMessage: "The Knock agent run was stopped." };
    default:
      // A run that failed still finished the tool call: its error is the tool result (isError).
      return { ...base, status: "completed", result: formatAgentResult(result) };
  }
}

/** The CreateTaskResult a tools/call answers with when the run is still going. */
export function createTaskResult(result: AgentRunResult, createdAt: Date) {
  return { resultType: "task", ...agentTask(result, createdAt) };
}

/** Maps a failure to reach the agent to the JSON-RPC error tasks/get and tasks/cancel answer with. */
function protocolError(error: AgentError): ProtocolError {
  const status = "status" in error ? (error.status as number | undefined) : undefined;
  if (status === 404 || status === 403 || status === 400) {
    return new ProtocolError(ProtocolErrorCode.InvalidParams, "Task not found");
  }
  return new ProtocolError(ProtocolErrorCode.InternalError, error.message);
}

const taskParams = z.object({ taskId: z.string() }).passthrough();

/**
 * Serves tasks/get and tasks/cancel for Knock agent tasks, and advertises the
 * extension. Called only when the session can start agent runs.
 */
export function registerAgentTaskHandlers(server: McpServer, env: Env, props: Props): void {
  server.server.registerCapabilities({ extensions: { [TASKS_EXTENSION]: {} } });

  const resolve = (params: { taskId: string }, ctx: ServerContext) => {
    if (!clientSupportsTasks(ctx)) {
      throw new ProtocolError(-32021, "Missing required client capability", {
        requiredCapabilities: { extensions: { [TASKS_EXTENSION]: {} } },
      });
    }
    const task = decodeTaskId(params.taskId);
    if (!task) throw new ProtocolError(ProtocolErrorCode.InvalidParams, "Task not found");
    return task;
  };

  server.server.setRequestHandler(
    "tasks/get",
    { params: taskParams },
    async (params: { taskId: string }, ctx: ServerContext) => {
      Sentry.setTag("knock.tool", "tasks/get");
      const { sessionId, createdAt } = resolve(params, ctx);
      const polled = await streamAgentSessionOnce({ env, props, sessionId });
      if (Result.isError(polled)) throw protocolError(polled.error);
      return agentTask(polled.value, createdAt);
    },
  );

  server.server.setRequestHandler(
    "tasks/cancel",
    { params: taskParams },
    async (params: { taskId: string }, ctx: ServerContext) => {
      Sentry.setTag("knock.tool", "tasks/cancel");
      const { sessionId } = resolve(params, ctx);
      const stopped = await requestAgentStop(env, props, sessionId);
      if (Result.isError(stopped)) throw protocolError(stopped.error);
      return {};
    },
  );
}
