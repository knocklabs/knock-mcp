import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import { apiOverrides } from "../overrides/api";
import {
  ConfirmationError,
  type ConfirmationArgs,
  type ConfirmationLookup,
} from "../overrides/confirmations";
import { mapiOverrides } from "../overrides/mapi";
import type { RegisteredTool } from "../registry";
import { buildPath, sendRequest, type ExecutorContext } from "./executor";
import { readBody } from "./response";

/** How long a confirmation token stays valid. Keep in sync with CONFIRMATION_MINUTES in the generator. */
export const CONFIRMATION_TTL_MS = 15 * 60 * 1000;
const MAX_PENDING = 100;

interface Pending {
  tool: string;
  digest: string;
  expiresAt: number;
}

/** The arguments a confirmation covers: everything except the token itself, with keys sorted. */
export function argsDigest(args: Record<string, unknown>): string {
  const sort = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(sort);
    if (value && typeof value === "object") {
      return Object.fromEntries(
        Object.keys(value as Record<string, unknown>)
          .filter((key) => key !== "confirmation_token")
          .sort()
          .map((key) => [key, sort((value as Record<string, unknown>)[key])]),
      );
    }
    return value;
  };
  return JSON.stringify(sort(args));
}

/**
 * One-time confirmation tokens for tools that need confirmation, as PostHog
 * does. `<name>_prepare` issues a token for one tool and one set of
 * arguments; the tool consumes it. Tokens live in the session's memory, so
 * they can't cross sessions, and expire after CONFIRMATION_TTL_MS.
 *
 * This is a guard that makes the agent show the user what will happen and
 * get their go-ahead, not an authorization check: the session's token
 * already allows the action.
 */
export class ConfirmationStore {
  private readonly pending = new Map<string, Pending>();
  private readonly now: () => number;

  constructor(now: () => number = Date.now) {
    this.now = now;
  }

  issue(tool: string, args: Record<string, unknown>): string {
    this.prune();
    const token = crypto.randomUUID();
    this.pending.set(token, {
      tool,
      digest: argsDigest(args),
      expiresAt: this.now() + CONFIRMATION_TTL_MS,
    });
    return token;
  }

  /** Uses up the token in `args.confirmation_token`. Returns an error message, or null when it's valid. */
  consume(tool: string, args: Record<string, unknown>): string | null {
    const prepare = `${tool}_prepare`;
    const token = args.confirmation_token;
    if (typeof token !== "string" || !token) {
      return `${tool} needs confirmation. Call ${prepare} with the same arguments, show the user what it returns, and call ${tool} again with its confirmation_token once they confirm.`;
    }
    const entry = this.pending.get(token);
    if (!entry || entry.expiresAt <= this.now()) {
      this.pending.delete(token);
      return `That confirmation_token is unknown, already used or expired. Call ${prepare} again and get the user's confirmation.`;
    }
    if (entry.tool !== tool) {
      return `That confirmation_token was issued for ${entry.tool}, not ${tool}. Call ${prepare}.`;
    }
    if (entry.digest !== argsDigest(args)) {
      return `These arguments differ from the ones ${prepare} checked. Call ${prepare} again with these arguments and confirm with the user.`;
    }
    this.pending.delete(token);
    return null;
  }

  private prune(): void {
    const now = this.now();
    for (const [token, entry] of this.pending) {
      if (entry.expiresAt <= now) this.pending.delete(token);
    }
    while (this.pending.size >= MAX_PENDING) {
      const oldest = this.pending.keys().next().value;
      if (oldest === undefined) break;
      this.pending.delete(oldest);
    }
  }
}

function errorResult(message: string): CallToolResult {
  return { content: [{ type: "text", text: message }], isError: true };
}

/** ConfirmationLookup backed by the session's credentials. */
function confirmationLookup(ctx: ExecutorContext): ConfirmationLookup {
  return {
    async read(request, notFound) {
      const response = await sendRequest(ctx, { ...request, method: "GET" });
      const body = await readBody(response);
      if (response.status === 404) throw new ConfirmationError(notFound);
      if (!response.ok) {
        throw new ConfirmationError(
          `Couldn't look up what this would affect (${response.status}): ${JSON.stringify(body).slice(0, 300)}`,
        );
      }
      return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
    },
  };
}

/** The summary for a `<name>_prepare` tool, from its tool's override (`confirm.summary`). */
export function confirmationSummary(tool: RegisteredTool) {
  const overrides = tool.api === "mapi" ? mapiOverrides : apiOverrides;
  return overrides[tool.specName]?.confirm?.summary;
}

/**
 * Runs a `<name>_prepare` tool: describes what the action will do, using the
 * summary in its override, and issues a confirmation token for it.
 */
export async function prepareAction(
  tool: RegisteredTool,
  args: ConfirmationArgs,
  ctx: ExecutorContext,
): Promise<CallToolResult> {
  const target = tool.prepares as string;
  const summarize = confirmationSummary(tool);
  if (!summarize) return errorResult(`${target} has no confirmation summary configured.`);

  let summary: string;
  try {
    summary = await summarize(args, confirmationLookup(ctx));
  } catch (error) {
    if (error instanceof ConfirmationError) return errorResult(error.message);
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
