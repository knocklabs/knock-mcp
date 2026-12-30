import { instrument, PostHogMCPAnalyticsEvent, type BeforeSendFn } from "@posthog/mcp";
import type { McpServer } from "@modelcontextprotocol/server";
import { PostHog } from "posthog-node";

import { feedbackOptions } from "./feedback";
import type { InstrumentHooks } from "./build-server";
import type { Props } from "./types";

const DEFAULT_POSTHOG_HOST = "https://us.i.posthog.com";

type CaptureEvent = Parameters<BeforeSendFn>[0];

/**
 * Events that are never sent to PostHog because they carry no usage signal at our volume.
 * Clients re-run `initialize` several times per session (Claude Code does it roughly every 3-4
 * minutes), and each one also fires a standalone `$identify` and usually a `tools/list`, so these
 * three were ~99% of our event volume. Every event we still send carries `distinct_id`, `$set`
 * person properties and `$groups`, so `$identify` adds nothing that tool calls do not already
 * provide. Dropping `$mcp_tools_list` gives up `$mcp_listed_tool_names`; the advertised tool set
 * follows from the connection's URL settings (src/session-config.ts), so it can be derived from
 * code when needed.
 */
const DROPPED_EVENTS: ReadonlySet<string> = new Set([
  PostHogMCPAnalyticsEvent.Initialize,
  PostHogMCPAnalyticsEvent.Identify,
  PostHogMCPAnalyticsEvent.ToolsList,
]);

export const dropLowSignalEvents = (event: CaptureEvent): CaptureEvent | null =>
  DROPPED_EVENTS.has(event.event) ? null : event;

const CLIENT_NAME_PROPERTY = "$mcp_client_name";

/**
 * Properties that carry what a call was about rather than how it went: the
 * request (tool arguments), the result, error text (which can echo either) and
 * the model's description of the user's goal. Arguments and results hold our
 * customers' data, such as their users' names, emails and channel data, so
 * none of it goes to analytics. Sizes stand in for the first two.
 */
const CONTENT_PROPERTIES = [
  "$mcp_parameters",
  "$mcp_response",
  "$mcp_error_message",
  "$mcp_intent",
];

const byteLength = (value: unknown): number | undefined => {
  if (value === undefined) return undefined;
  try {
    return new TextEncoder().encode(JSON.stringify(value)).byteLength;
  } catch {
    return undefined;
  }
};

/**
 * Keeps only metadata on an event: the tool, client, timing, outcome, error
 * type and input key names stay; content is replaced by its size.
 */
export function stripContent(event: CaptureEvent): CaptureEvent {
  const { properties } = event;
  if (!CONTENT_PROPERTIES.some((key) => key in properties)) return event;
  const kept: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(properties)) {
    if (!CONTENT_PROPERTIES.includes(key)) kept[key] = value;
  }
  const parameters = properties.$mcp_parameters as
    | { request?: { params?: { arguments?: unknown } } }
    | undefined;
  const argumentsBytes = byteLength(parameters?.request?.params?.arguments);
  const responseBytes = byteLength(properties.$mcp_response);
  if (argumentsBytes !== undefined) kept.mcp_arguments_bytes = argumentsBytes;
  if (responseBytes !== undefined) kept.mcp_response_bytes = responseBytes;
  return { ...event, properties: kept };
}

/**
 * Drops low-signal events, strips call content (see CONTENT_PROPERTIES), and
 * names the client from its OAuth registration when the request doesn't. The
 * 2025-era protocols only name it in `initialize`, which is a request of its own.
 */
export function prepareEvents(clientName: string | undefined): BeforeSendFn {
  return (event) => {
    const dropped = dropLowSignalEvents(event);
    if (!dropped) return null;
    const kept = stripContent(dropped);
    if (!clientName || kept.properties[CLIENT_NAME_PROPERTY]) return kept;
    return { ...kept, properties: { ...kept.properties, [CLIENT_NAME_PROPERTY]: clientName } };
  };
}

type PostHogEnv = {
  POSTHOG_PROJECT_TOKEN?: string;
  POSTHOG_HOST?: string;
};
type PostHogIdentity = Pick<
  Props,
  "accountName" | "accountSlug" | "authKind" | "clientApplication" | "email" | "userId"
>;

export function instrumentPostHogMcp(
  server: McpServer,
  env: PostHogEnv,
  identity: PostHogIdentity,
  waitUntil: (promise: Promise<unknown>) => void,
  hooks?: InstrumentHooks,
): PostHog | undefined {
  if (!env.POSTHOG_PROJECT_TOKEN) {
    return undefined;
  }

  const posthog = new PostHog(env.POSTHOG_PROJECT_TOKEN, {
    host: env.POSTHOG_HOST || DEFAULT_POSTHOG_HOST,
    waitUntil,
  });

  const distinctId =
    identity.userId ?? (identity.accountSlug ? `account:${identity.accountSlug}` : undefined);

  instrument(server, posthog, {
    captureModel: true,
    // No `context` parameter: the user's goal, in the model's words, often names customer data,
    // and the parameter added a required argument to every tool.
    enableConversationId: true,
    // Sentry is the source of truth for exception details; tool-call events still include error state.
    enableExceptionAutocapture: false,
    // send_feedback: recorded as $mcp_feedback, and sent to Knock's feedback endpoint too.
    // It covers what reportMissing's get_more_tools did (feedback_type "missing_capability").
    collectFeedback: feedbackOptions(hooks?.sendFeedback ?? (async () => undefined)),
    beforeSend: prepareEvents(identity.clientApplication?.name),
    identify: distinctId
      ? {
          distinctId,
          properties: {
            authKind: identity.authKind ?? (identity.accountSlug ? "service_token" : "oauth"),
            ...(identity.email ? { email: identity.email } : {}),
            ...(identity.accountSlug ? { accountSlug: identity.accountSlug } : {}),
            ...(identity.accountName ? { accountName: identity.accountName } : {}),
          },
          ...(identity.accountSlug ? { groups: { account: identity.accountSlug } } : {}),
        }
      : null,
  });

  return posthog;
}
