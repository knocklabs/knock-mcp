import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import type { RegisteredTool } from "../registry";

/** Management API resources → the learn topic that documents their shape. */
const MAPI_TOPICS: Record<string, string> = {
  workflows: "workflows",
  broadcasts: "broadcasts",
  guides: "guides",
  partials: "partials",
  email_layouts: "email-layouts",
  message_types: "message-types",
  commits: "version-control",
  branches: "version-control",
  preference_categories: "preferences",
  preference_center: "preferences",
};

/** The learn topic to read when a request to `tool` is rejected as invalid. */
export function learnTopicFor(tool: RegisteredTool): string | undefined {
  if (tool.api === "mapi") {
    const resource = /^\/v1\/([a-z_]+)/.exec(tool.path)?.[1];
    return resource ? MAPI_TOPICS[resource] : undefined;
  }
  if (/\/preferences(\/|$)/.test(tool.path)) return "preferences";
  if (tool.path.includes("/channel_data/")) return "channel-data";
  if (/^\/v1\/(users|objects|tenants)(\/|$)/.test(tool.path)) return "recipients";
  return undefined;
}

/**
 * Parses a Retry-After header (seconds, or an HTTP date) into milliseconds
 * from `now`. Undefined when it's missing or unreadable.
 */
export function retryAfterMs(header: string | null, now: number): number | undefined {
  if (!header) return undefined;
  const value = header.trim();
  if (/^\d+(\.\d+)?$/.test(value)) return Math.ceil(Number(value) * 1000);
  const date = Date.parse(value);
  return Number.isNaN(date) ? undefined : Math.max(0, date - now);
}

export interface HintContext {
  /** Learn topics this connection can read; empty when the learn tool isn't registered. */
  learnTopics: ReadonlySet<string>;
  now?: number;
}

/** What the model can do about a failed request, or undefined when there's nothing useful to add. */
export function recoveryHint(
  tool: RegisteredTool,
  response: Response,
  ctx: HintContext,
): string | undefined {
  const { status } = response;
  if (status === 400 || status === 422) {
    const topic = learnTopicFor(tool);
    if (topic && ctx.learnTopics.has(topic)) {
      return `Learn topic "${topic}" has the full shape this request must match: read it with the learn tool, fix the arguments, and try again.`;
    }
    return "Fix the arguments the error names and try again.";
  }
  if (status === 401) {
    return "Knock didn't accept this connection's credentials. Don't retry: ask the user to reconnect the Knock MCP server.";
  }
  if (status === 403) {
    return "The signed-in Knock user isn't allowed to do this; their role in the account may not permit it. Don't retry: tell the user.";
  }
  if (status === 404) {
    return "Check the key or id, the environment and the branch.";
  }
  if (status === 409) {
    return "This conflicts with the resource's current state: read it again, then retry with what you read.";
  }
  if (status === 429) {
    const wait = retryAfterMs(response.headers.get("Retry-After"), ctx.now ?? Date.now());
    const after = wait === undefined ? "" : ` Knock asked to wait ${Math.ceil(wait / 1000)}s.`;
    return `Knock is rate limiting this account, and retrying here didn't get through.${after} Wait before calling again, and avoid running many calls in parallel.`;
  }
  if (status >= 500) {
    const id = response.headers.get("x-request-id");
    return `Knock had a server error. Retry once; if it fails again, tell the user${id ? ` and include request id ${id}` : ""}.`;
  }
  return undefined;
}

/**
 * A GET that finds nothing is an answer, not a failure: it comes back as a
 * normal result naming what was looked up, so the model doesn't treat it as
 * a broken call.
 */
export function notFoundResult(
  tool: RegisteredTool,
  args: Record<string, unknown>,
  body: unknown,
): CallToolResult {
  const looked = [...tool.path.matchAll(/\{([^}]+)\}/g)].map(([, name]) => name);
  looked.push("environment", "branch");
  const given = looked
    .filter((name) => args[name] !== undefined && args[name] !== "")
    .map((name) => `${name}: ${JSON.stringify(args[name])}`);
  const message =
    body && typeof body === "object" && typeof (body as { message?: unknown }).message === "string"
      ? ` Knock said: ${(body as { message: string }).message}`
      : "";
  const text = `Not found: ${tool.name} found nothing${given.length ? ` for ${given.join(", ")}` : ""} (404).${message}\nIf it should exist, check the key or id, the environment and the branch.`;
  return { content: [{ type: "text", text }] };
}
