import type { CallToolResult, McpServer } from "@modelcontextprotocol/server";

import { FEEDBACK_TOOL_NAME } from "../feedback";
import { HANDWRITTEN_TOOL_NAMES, type RegisteredTool } from "../registry";
import type { SessionConfig } from "../session-config";
import { execToolFor } from "./exec";
import { HANDWRITTEN_TOOLS } from "./handwritten";
import { resolveName, similarNames } from "./names";

interface Redirect {
  to: string;
  /** How the new tool differs, when it isn't a straight rename. */
  note?: string;
}

const STEP_NOTE =
  'steps are saved as part of the whole workflow: get_workflow, change its steps, then upsert_workflow. Learn topic "workflows" has each step type';

/**
 * v1 tool names (the agent toolkit, code mode and the Knock agent) that v2
 * doesn't have, and what replaced them. Skills, docs and saved prompts still
 * use these names, so a call gets pointed at the new tool instead of a bare
 * "not found". v1 names that v2 kept (list_workflows, get_user, …) aren't here.
 */
export const V1_TOOL_REDIRECTS: Record<string, Redirect> = {
  search_mapi: { to: "exec_read", note: 'run it with command "search"' },
  execute_mapi_read: { to: "exec_read" },
  execute_mapi_write: { to: "exec_write" },
  get_more_tools: {
    to: FEEDBACK_TOOL_NAME,
    note: 'report the missing capability with feedback_type "missing_capability"',
  },
  start_knock_agent: { to: "start_agent_session" },
  get_knock_agent: { to: "get_agent_session" },
  stop_knock_agent: { to: "stop_agent_session" },
  test_workflow: { to: "run_test_workflow" },
  create_workflow: {
    to: "upsert_workflow",
    note: "it creates the workflow when the key is new",
  },
  upsert_workflow_batch_step: { to: "upsert_workflow", note: STEP_NOTE },
  upsert_workflow_chat_step: { to: "upsert_workflow", note: STEP_NOTE },
  upsert_workflow_delay_step: { to: "upsert_workflow", note: STEP_NOTE },
  upsert_workflow_email_step: { to: "upsert_workflow", note: STEP_NOTE },
  upsert_workflow_in_app_step: { to: "upsert_workflow", note: STEP_NOTE },
  upsert_workflow_push_step: { to: "upsert_workflow", note: STEP_NOTE },
  upsert_workflow_sms_step: { to: "upsert_workflow", note: STEP_NOTE },
  create_one_off_workflow_schedule: {
    to: "create_schedules",
    note: "a one-off schedule is a schedule with a single scheduled_at",
  },
  get_message_content: { to: "get_message_contents" },
  get_message_delivery_logs: { to: "list_message_delivery_logs" },
  get_message_events: { to: "list_message_events" },
  get_user_messages: { to: "list_messages_for_user" },
  get_user_preferences: { to: "get_user_preference_set" },
  set_user_preferences: { to: "update_user_preference_set" },
  subscribe_users_to_object: { to: "add_subscriptions_for_object" },
  unsubscribe_users_from_object: { to: "delete_subscriptions_for_object" },
  upsert_user: { to: "identify_user" },
  upsert_tenant: { to: "set_tenant" },
  upsert_object: { to: "set_object" },
};

const EXEC_TOOL_NAMES = ["exec", "exec_read", "exec_write"];

/** What a session exposes, enough to say how to reach a tool from it. */
export interface RedirectSession {
  config: Pick<SessionConfig, "mode" | "readonly" | "splitWrites" | "readonlyToolsets">;
  selected: RegisteredTool[];
  listed: RegisteredTool[];
  execOnlyHidden: RegisteredTool[];
  handwritten: Set<string>;
  /** The exec tools registered: none in tools mode, `exec`, or exec_read (+ exec_write). */
  execTools: string[];
}

/** Whether the session hides `toolset`'s tools that change data. */
function readonlyFor(toolset: string, s: RedirectSession): boolean {
  return s.config.readonly || Boolean(s.config.readonlyToolsets?.includes(toolset));
}

function urlHint(param: string): string {
  return `add ${param} to this connection's MCP URL and reconnect`;
}

/** How this session calls `name`, or why it can't. */
function reach(name: string, tool: RegisteredTool | undefined, s: RedirectSession): string {
  const exec = s.config.mode === "exec";
  if (EXEC_TOOL_NAMES.includes(name)) {
    if (!exec) {
      return "This connection is in tools mode, so each Knock API endpoint is its own tool: call the one you need directly (for example list_workflows or upsert_workflow).";
    }
    if (s.execTools.includes(name)) return `Call ${name}.`;
    if (s.execTools.includes("exec"))
      return "Call exec: it reads and, unless the connection is read-only, writes.";
    if (name === "exec_write")
      return "This connection is read-only, so exec_write isn't available.";
    return `This connection splits reads and writes: call exec_read${s.execTools.includes("exec_write") ? ", or exec_write for tools that change data" : ""}.`;
  }

  if (!tool) {
    // Every connection has send_feedback (from PostHog's instrumentation or our own).
    if (s.handwritten.has(name) || name === FEEDBACK_TOOL_NAME) return `Call ${name}.`;
    const handwritten = HANDWRITTEN_TOOLS.find((t) => t.name === name);
    if (
      handwritten &&
      !handwritten.annotations.readOnlyHint &&
      readonlyFor(handwritten.toolset, s)
    ) {
      return `This connection is read-only, so ${name} is hidden.`;
    }
    const toolset = handwritten?.toolset ?? "agent";
    return `${name} isn't on this connection: ${urlHint(`the ${toolset} toolset (toolsets=…,${toolset})`)}.`;
  }

  if (s.listed.some((t) => t.name === name)) return `Call ${name}.`;
  if (exec && s.selected.some((t) => t.name === name)) {
    const via = execToolFor(tool, s.config.splitWrites);
    return `Call ${via} with command "call" and tool "${name}" (run "info" first for its arguments).`;
  }
  if (s.execOnlyHidden.some((t) => t.name === name)) {
    return `${name}'s schema is too large to list in tools mode: ${urlHint("mode=exec")}.`;
  }
  if (!tool.annotations.readOnlyHint && readonlyFor(tool.toolset, s)) {
    return s.config.readonly
      ? `This connection is read-only, so ${name} is hidden.`
      : `This connection's ${tool.toolset} toolset is read-only, so ${name} is hidden.`;
  }
  return `${name} isn't on this connection: ${urlHint(`the ${tool.toolset} toolset (toolsets=…,${tool.toolset}) or tools=${name}`)}.`;
}

/**
 * `name`, or for an exec tool name the exec tool this session registers in its
 * place (`exec` for exec_read/exec_write and the other way round); undefined
 * when the session has no exec tool.
 */
function sessionExecName(name: string, s: RedirectSession): string | undefined {
  if (!EXEC_TOOL_NAMES.includes(name) || s.execTools.includes(name)) return name;
  if (s.execTools.includes("exec")) return "exec";
  if (name === "exec_write") return s.execTools.includes("exec_write") ? name : undefined;
  return s.execTools.includes("exec_read") ? "exec_read" : undefined;
}

/** The message for a call to a v1 tool name, or undefined when `name` isn't one. */
export function redirectMessage(
  name: string,
  session: RedirectSession,
  byName: Map<string, RegisteredTool>,
): string | undefined {
  if (!Object.hasOwn(V1_TOOL_REDIRECTS, name)) return undefined;
  const redirect = V1_TOOL_REDIRECTS[name];
  // v1's execute_mapi_* map to exec_read / exec_write; without split_writes both are `exec`.
  const to = sessionExecName(redirect.to, session) ?? redirect.to;
  const note = redirect.note ? `; ${redirect.note}` : "";
  return `${name} is a Knock MCP v1 tool name: in v2, use ${to}${note}. ${reach(to, byName.get(to), session)}`;
}

type CallHandler = (
  request: { params: { name: string } },
  extra: unknown,
) => Promise<CallToolResult>;

/**
 * Handles calls to names this server doesn't register: a registered tool
 * spelled with hyphens or different case runs that tool, and any other name
 * gets an error result saying what `message` knows (where a v1 tool went, how
 * to reach a tool, or the closest names). The SDK would throw a protocol error
 * instead, which models don't always see. Call after every tool is registered.
 */
export function installRedirects(server: McpServer, message: (name: string) => string | undefined) {
  // The SDK keeps both maps private; advertiseJsonSchemas wraps tools/list the same way.
  const internals = server as unknown as { _registeredTools: Record<string, unknown> };
  const handlers = (server.server as unknown as { _requestHandlers: Map<string, CallHandler> })
    ._requestHandlers;
  const inner = handlers.get("tools/call");
  if (!inner) throw new Error("installRedirects: no tools/call handler; register tools first");

  server.server.setRequestHandler("tools/call", async (request, extra) => {
    const name = request.params.name;
    if (!Object.hasOwn(internals._registeredTools, name)) {
      const canonical = resolveName(name, Object.keys(internals._registeredTools));
      if (canonical)
        return inner({ ...request, params: { ...request.params, name: canonical } }, extra);
      const text = message(name) ?? `No tool named ${name}.`;
      return { content: [{ type: "text", text }], isError: true };
    }
    return inner(request, extra);
  });
}

/**
 * The message for a call to a real tool this connection doesn't register,
 * e.g. list_workflows in exec mode or list_users outside its toolset.
 */
export function unregisteredMessage(
  name: string,
  session: RedirectSession,
  byName: Map<string, RegisteredTool>,
): string | undefined {
  const tool = byName.get(name);
  const known = tool || HANDWRITTEN_TOOL_NAMES.includes(name);
  if (!known) return undefined;
  return reach(name, tool, session);
}

/** Every tool name this server knows, on this connection or not, plus the v1 names it redirects. */
export function knownToolNames(byName: Map<string, RegisteredTool>): string[] {
  return [...byName.keys(), ...HANDWRITTEN_TOOL_NAMES, ...Object.keys(V1_TOOL_REDIRECTS)];
}

/**
 * Where a name the model typed went, or how to reach it: a v1 name's
 * replacement, how to reach a real tool this connection doesn't list, or the
 * closest real names when it's a near miss. Hyphens and case don't matter.
 */
export function whereIsMessage(
  typed: string,
  session: RedirectSession,
  byName: Map<string, RegisteredTool>,
): string | undefined {
  const known = knownToolNames(byName);
  const name = resolveName(typed, known) ?? typed;
  const direct =
    redirectMessage(name, session, byName) ?? unregisteredMessage(name, session, byName);
  if (direct) return direct;

  // A near miss on a v1 name (upsert_users) points at what replaced it, and
  // exec tool names become the one this session has, so every name listed exists.
  const closest = [
    ...new Set(
      similarNames(typed, known)
        .map((c) => sessionExecName(V1_TOOL_REDIRECTS[c]?.to ?? c, session))
        .filter((c): c is string => c !== undefined),
    ),
  ];
  if (!closest.length) return undefined;
  return `No tool named ${typed}. Closest: ${closest.join(", ")}. ${reach(closest[0], byName.get(closest[0]), session)}`;
}
