import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import { apiOverrides } from "../overrides/api";
import { mapiOverrides } from "../overrides/mapi";
import { PreviewError, type PreviewArgs, type PreviewTools } from "../overrides/previews";
import type { RegisteredTool } from "../registry";
import { CONFIRMATION_TTL_MS } from "./confirmations";
import { buildPath, sendRequest, type ExecutorContext } from "./executor";
import { readBody } from "./response";

function errorResult(message: string): CallToolResult {
  return { content: [{ type: "text", text: message }], isError: true };
}

/** PreviewTools backed by the session's credentials. */
function previewTools(ctx: ExecutorContext): PreviewTools {
  return {
    async read(request, notFound) {
      const response = await sendRequest(ctx, { ...request, method: "GET" });
      const body = await readBody(response);
      if (response.status === 404) throw new PreviewError(notFound);
      if (!response.ok) {
        throw new PreviewError(
          `Couldn't look up what this would affect (${response.status}): ${JSON.stringify(body).slice(0, 300)}`,
        );
      }
      return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
    },
  };
}

/** The preview for a `<name>_prepare` tool, from its tool's override (`confirm.preview`). */
export function previewFor(tool: RegisteredTool) {
  const overrides = tool.api === "mapi" ? mapiOverrides : apiOverrides;
  return overrides[tool.specName]?.confirm?.preview;
}

/**
 * Runs a `<name>_prepare` tool: describes what the action will do, using the
 * preview in its override, and issues a confirmation token for it.
 */
export async function prepareAction(
  tool: RegisteredTool,
  args: PreviewArgs,
  ctx: ExecutorContext,
): Promise<CallToolResult> {
  const target = tool.prepares as string;
  const preview = previewFor(tool);
  if (!preview) return errorResult(`${target} has no confirmation preview configured.`);

  let summary: string;
  try {
    summary = await preview(args, previewTools(ctx));
  } catch (error) {
    if (error instanceof PreviewError) return errorResult(error.message);
    throw error;
  }

  const token = ctx.confirmations.issue(target, args);
  const minutes = Math.round(CONFIRMATION_TTL_MS / 60_000);
  return {
    content: [
      {
        type: "text",
        text: [
          `Confirm before running ${target}:`,
          "",
          summary,
          "",
          `Request: ${tool.method} ${buildPath(tool, args)} with ${JSON.stringify(args)}`,
          "",
          `Show this to the user and ask them to confirm. Only if they do, call ${target} with the same arguments plus "confirmation_token": "${token}". The token works once, for these arguments, for ${minutes} minutes.`,
        ].join("\n"),
      },
    ],
  };
}
