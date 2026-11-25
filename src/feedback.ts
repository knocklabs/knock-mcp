import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CollectFeedbackOptions, FeedbackReport } from "@posthog/mcp";
import * as Sentry from "@sentry/cloudflare";
import { z } from "zod";

import { sendRequest, type ExecutorContext } from "./http/executor";

/**
 * The `send_feedback` tool comes from PostHog's MCP instrumentation
 * (`collectFeedback`), which records every report as a `$mcp_feedback` event.
 * Its `onFeedback` handler also sends the report to Knock's feedback endpoint
 * (`POST /v1/feedback`), so it reaches the Knock team whether or not they
 * look in PostHog. Without PostHog, registerFeedbackTool serves the same
 * tool and sends reports to Knock alone.
 */
export const FEEDBACK_TOOL_NAME = "send_feedback";

const DESCRIPTION =
  "Send feedback about Knock's MCP server and API to the Knock team. Most important: report a missing capability whenever no available tool fits your task, even if you worked around it (feedback_type \"missing_capability\"). Also welcome: a tool that failed or confused you, an unhelpful error, a misleading description or schema, or something that worked well. This records the feedback; it does not add or change tools. Don't include credentials, secrets, personal data about the user's customers, or full conversations.";

/** Extra fields Knock's endpoint takes that PostHog's schema doesn't have. */
const EXTRA_PROPERTIES: CollectFeedbackOptions["extraProperties"] = {
  task: {
    type: "string",
    description: "Optional: what you were trying to do for the user, in one sentence.",
  },
  product: {
    type: "string",
    description:
      "Optional: the Knock product involved, such as workflows, broadcasts, guides, preferences or version control.",
  },
};

export interface FeedbackRequest {
  message: string;
  context: Record<string, unknown>;
}

/** Knock caps `context` at 64 KiB of JSON; each free-text field stays well inside it. */
const MAX_CONTEXT_FIELD_CHARS = 4_000;
const MAX_MESSAGE_CHARS = 10_000;

function str(value: unknown, max = MAX_CONTEXT_FIELD_CHARS): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : undefined;
}

/** Maps a PostHog feedback report onto Knock's FeedbackRequest, or undefined when it says nothing. */
export function feedbackRequest(report: FeedbackReport): FeedbackRequest | undefined {
  const message = (
    [report.summary, report.details]
      .map((text) => str(text, MAX_MESSAGE_CHARS))
      .filter(Boolean)
      .join("\n\n") ||
    str(report.suggestedImprovement, MAX_MESSAGE_CHARS) ||
    str(report.frictionPoints, MAX_MESSAGE_CHARS)
  )?.slice(0, MAX_MESSAGE_CHARS);
  if (!message) return undefined;

  const model = str(report.raw.llm_model, 200);
  // Undefined fields drop out when the body is serialized.
  const context: Record<string, unknown> = {
    source: "mcp",
    type: report.feedbackType,
    tool: str(report.toolName, 200),
    task: str(report.extras.task),
    product: str(report.extras.product, 200),
    actual: str(report.frictionPoints),
    expected: str(report.suggestedImprovement),
    model: model && model.toLowerCase() !== "unknown" ? model : undefined,
    sentiment: report.sentiment,
    task_completed: report.taskCompleted,
  };
  return { message, context };
}

/**
 * Sends a report to Knock. Returns the reply the agent sees; a failure throws,
 * so PostHog falls back to its default acknowledgement (the `$mcp_feedback`
 * event is captured either way).
 */
export function knockFeedbackSender(
  executor: ExecutorContext,
): (report: FeedbackReport) => Promise<string | undefined> {
  return async (report) => {
    const body = feedbackRequest(report);
    if (!body) return undefined;
    try {
      const response = await sendRequest(executor, {
        api: "mapi",
        method: "POST",
        url: "/v1/feedback",
        body: JSON.stringify(body),
      });
      await response.body?.cancel();
      if (!response.ok) throw new Error(`POST /v1/feedback failed with ${response.status}`);
    } catch (error) {
      Sentry.captureException(error);
      throw error;
    }
    return "Thanks: your feedback was sent to the Knock team. No new tools are available, so carry on with the ones already listed.";
  };
}

/** The `collectFeedback` option for PostHog's instrumentation. */
export function feedbackOptions(
  onFeedback: (report: FeedbackReport) => Promise<string | undefined>,
): CollectFeedbackOptions {
  return {
    toolName: FEEDBACK_TOOL_NAME,
    description: DESCRIPTION,
    extraProperties: EXTRA_PROPERTIES,
    onFeedback,
  };
}

const FEEDBACK_TYPES = ["missing_capability", "issue", "praise", "other"] as const;

/**
 * The send_feedback tool for sessions PostHog doesn't instrument (no
 * POSTHOG_PROJECT_TOKEN): the same arguments as PostHog's tool, sent to
 * Knock's feedback endpoint alone.
 */
export function registerFeedbackTool(
  server: McpServer,
  send: (report: FeedbackReport) => Promise<string | undefined>,
): void {
  server.registerTool(
    FEEDBACK_TOOL_NAME,
    {
      title: "Send feedback to Knock",
      description: DESCRIPTION,
      inputSchema: {
        feedback_type: z
          .enum(FEEDBACK_TYPES)
          .describe(
            "missing_capability: no tool fits the task. issue: a tool failed, confused you or misled you. praise: something worked well. other: anything else.",
          ),
        summary: z.string().describe("One self-contained sentence."),
        details: z
          .string()
          .optional()
          .describe("Optional: what you tried, parameter values and error text."),
        friction_points: z.string().optional().describe("Optional: what slowed you down."),
        suggested_improvement: z
          .string()
          .optional()
          .describe("Optional: the change that would have helped."),
        tool_name: z.string().optional().describe("Optional: the tool this is about."),
        sentiment: z.enum(["positive", "neutral", "negative", "mixed"]).optional(),
        task_completed: z
          .boolean()
          .optional()
          .describe("Optional: whether you still completed the task."),
        task: z.string().optional().describe(EXTRA_PROPERTIES!.task.description!),
        product: z.string().optional().describe(EXTRA_PROPERTIES!.product.description!),
      },
      annotations: {
        title: "Send feedback to Knock",
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async (args) => {
      Sentry.setTag("knock.tool", FEEDBACK_TOOL_NAME);
      const report: FeedbackReport = {
        feedbackType: args.feedback_type,
        summary: args.summary,
        details: args.details,
        frictionPoints: args.friction_points,
        suggestedImprovement: args.suggested_improvement,
        toolName: args.tool_name,
        sentiment: args.sentiment,
        taskCompleted: args.task_completed,
        extras: {
          ...(args.task ? { task: args.task } : {}),
          ...(args.product ? { product: args.product } : {}),
        },
        raw: args,
      };
      try {
        const reply = await send(report);
        return {
          content: [
            { type: "text", text: reply ?? "Add a summary of the feedback and send it again." },
          ],
          ...(reply ? {} : { isError: true }),
        };
      } catch {
        return {
          content: [
            {
              type: "text",
              text: "Couldn't send the feedback to Knock. Carry on with the task; don't retry.",
            },
          ],
          isError: true,
        };
      }
    },
  );
}
