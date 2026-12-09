import type { CallToolResult } from "@modelcontextprotocol/server";
import * as Sentry from "@sentry/cloudflare";
import { base64url } from "jose";

import { apiOverrides } from "../overrides/api";
import {
  ConfirmationError,
  type ConfirmationArgs,
  type ConfirmationContent,
  type ConfirmationLookup,
} from "../overrides/confirmations";
import { mapiOverrides } from "../overrides/mapi";
import type { RegisteredTool } from "../registry";
import { buildPath, sendRequest, type ExecutorContext } from "./executor";
import { readBody, wrapUntrusted } from "./response";

/** How long a confirmation token stays valid. Keep in sync with CONFIRMATION_MINUTES in the generator. */
export const CONFIRMATION_TTL_MS = 15 * 60 * 1000;
/** Shortest signing key accepted, in bytes. */
const MIN_KEY_BYTES = 32;
/** Token layout: expiry in Unix seconds (uint32), summary hash, HMAC-SHA256. */
const EXPIRY_BYTES = 4;
const SUMMARY_BYTES = 16;
const MAC_BYTES = 32;

/** The arguments a confirmation covers: everything except the token itself, with keys sorted. */
export function argsDigest(args: Record<string, unknown>): string {
  const sort = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(sort);
    if (value && typeof value === "object") {
      return Object.fromEntries(
        Object.keys(value as Record<string, unknown>)
          .sort()
          .map((key) => [key, sort((value as Record<string, unknown>)[key])]),
      );
    }
    return value;
  };
  // Only the top-level token is left out: a nested field with that name is part of the request.
  const { confirmation_token: _, ...rest } = args;
  return JSON.stringify(sort(rest));
}

/** The server's signing key is missing or too short, so tokens can't be issued or checked. */
class ConfirmationsNotConfiguredError extends Error {}

/** What a summary covers, as one string: its text, plus any state it names that the text doesn't show. */
function summaryContent(summary: ConfirmationContent): string {
  return typeof summary === "string"
    ? JSON.stringify([summary])
    : JSON.stringify([summary.text, summary.covers]);
}

async function summaryHash(summary: ConfirmationContent): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(summaryContent(summary)),
  );
  return new Uint8Array(digest).slice(0, SUMMARY_BYTES);
}

/** A token that passed its signature and expiry checks. */
export interface VerifiedConfirmation {
  /** Whether the action would still do what the user was shown. */
  stillCovers: (summary: ConfirmationContent) => Promise<boolean>;
}

/**
 * Signed confirmation tokens for tools that need confirmation.
 * `<name>_prepare` issues a token for one caller, one tool, one set of
 * arguments and one summary; the tool checks it, then checks that the summary
 * still holds. Nothing is stored, so any instance can check a token.
 *
 * A token can be used more than once until it expires. The summary check
 * refuses most repeats, since the action has usually changed what the summary
 * says (a deleted record, a sent broadcast, promoted commits).
 *
 * This is a guard that makes the agent show the user what will happen and
 * get their go-ahead, not an authorization check: the session's token
 * already allows the action.
 */
export class ConfirmationSigner {
  private readonly signingKey: string | undefined;
  private readonly caller: () => string;
  private readonly now: () => number;
  private imported: Promise<CryptoKey> | undefined;

  constructor(input: {
    /** CONFIRMATION_SIGNING_KEY: at least 32 random bytes. */
    signingKey: string | undefined;
    /** The credential tokens are bound to; the same one in every session that uses it. */
    caller: () => string;
    now?: () => number;
  }) {
    this.signingKey = input.signingKey;
    this.caller = input.caller;
    this.now = input.now ?? Date.now;
  }

  async issue(
    tool: string,
    args: Record<string, unknown>,
    summary: ConfirmationContent,
  ): Promise<string> {
    const key = await this.key();
    const token = new Uint8Array(EXPIRY_BYTES + SUMMARY_BYTES + MAC_BYTES);
    const expiresAt = Math.floor((this.now() + CONFIRMATION_TTL_MS) / 1000);
    new DataView(token.buffer).setUint32(0, expiresAt);
    token.set(await summaryHash(summary), EXPIRY_BYTES);
    const mac = await crypto.subtle.sign("HMAC", key, this.signedContent(tool, args, token));
    token.set(new Uint8Array(mac), EXPIRY_BYTES + SUMMARY_BYTES);
    return base64url.encode(token);
  }

  /** Checks `args.confirmation_token` without looking anything up. Returns an error message when it isn't valid. */
  async verify(
    tool: string,
    args: Record<string, unknown>,
  ): Promise<VerifiedConfirmation | { problem: string }> {
    const prepare = `${tool}_prepare`;
    const encoded = args.confirmation_token;
    if (typeof encoded !== "string" || !encoded) {
      return { problem: missingToken(tool) };
    }
    const token = decodeToken(encoded);
    const valid =
      token &&
      (await crypto.subtle.verify(
        "HMAC",
        await this.key(),
        token.slice(EXPIRY_BYTES + SUMMARY_BYTES),
        this.signedContent(tool, args, token),
      ));
    if (!token || !valid) {
      return {
        problem: `That confirmation_token isn't valid for ${tool} with these arguments on this connection. Call ${prepare} with exactly these arguments and get the user's confirmation.`,
      };
    }
    const expiresAt = new DataView(token.buffer).getUint32(0);
    if (expiresAt * 1000 <= this.now()) {
      return {
        problem: `That confirmation_token has expired. Call ${prepare} again and get the user's confirmation.`,
      };
    }
    const confirmed = token.slice(EXPIRY_BYTES, EXPIRY_BYTES + SUMMARY_BYTES);
    return {
      stillCovers: async (summary) => {
        const current = await summaryHash(summary);
        return current.every((byte, i) => byte === confirmed[i]);
      },
    };
  }

  /** Everything the signature covers. JSON keeps the parts from running into each other. */
  private signedContent(tool: string, args: Record<string, unknown>, token: Uint8Array) {
    const header = base64url.encode(token.slice(0, EXPIRY_BYTES + SUMMARY_BYTES));
    return new TextEncoder().encode(
      JSON.stringify(["knock-mcp-confirmation-v1", this.caller(), tool, argsDigest(args), header]),
    );
  }

  private async key(): Promise<CryptoKey> {
    const bytes = new TextEncoder().encode(this.signingKey ?? "");
    if (bytes.length < MIN_KEY_BYTES) throw new ConfirmationsNotConfiguredError();
    this.imported ??= crypto.subtle.importKey(
      "raw",
      bytes,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign", "verify"],
    );
    return this.imported;
  }
}

function decodeToken(encoded: string): Uint8Array<ArrayBuffer> | undefined {
  try {
    // Copied so the buffer starts at the token's first byte.
    const token = new Uint8Array(base64url.decode(encoded));
    return token.length === EXPIRY_BYTES + SUMMARY_BYTES + MAC_BYTES ? token : undefined;
  } catch {
    return undefined;
  }
}

/** How to confirm, for a call that came without a token. */
export function missingToken(tool: string): string {
  return `${tool} needs confirmation. Call ${tool}_prepare with the same arguments, show the user what it returns, and call ${tool} again with its confirmation_token once they confirm.`;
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

const summaryText = (summary: ConfirmationContent): string =>
  typeof summary === "string" ? summary : summary.text;

/** Bounds the Request line of a prepare result; a bulk call can carry thousands of IDs. */
const MAX_REQUEST_ARGS_CHARS = 2_000;

/**
 * A summary as the model sees it. Public API summaries quote records that the
 * account's own users wrote (a user's name or email), so they're wrapped like
 * any other public API result.
 */
function shownSummary(tool: RegisteredTool, summary: ConfirmationContent): string {
  const text = summaryText(summary);
  return tool.api === "api" || tool.response?.untrusted ? wrapUntrusted(text) : text;
}

function requestArgs(args: ConfirmationArgs): string {
  const json = JSON.stringify(args);
  return json.length > MAX_REQUEST_ARGS_CHARS
    ? `${json.slice(0, MAX_REQUEST_ARGS_CHARS)}… (cut; send exactly the arguments you passed)`
    : json;
}

/** Turns the failures a summary or the signer can hit into results; anything else is thrown on. */
function confirmationFailure(error: unknown): CallToolResult {
  if (error instanceof ConfirmationError) return errorResult(error.message);
  if (error instanceof ConfirmationsNotConfiguredError) {
    Sentry.captureMessage("CONFIRMATION_SIGNING_KEY is missing or too short", "error");
    return errorResult(
      "This server can't confirm actions right now because its signing key isn't set up, so nothing was changed. Tell the user; trying again won't help.",
    );
  }
  throw error;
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

  let summary: ConfirmationContent;
  let token: string;
  try {
    summary = await summarize(args, confirmationLookup(ctx));
    token = await ctx.confirmations.issue(target, args, summary);
  } catch (error) {
    return confirmationFailure(error);
  }

  const minutes = Math.round(CONFIRMATION_TTL_MS / 60_000);
  return {
    content: [
      {
        type: "text",
        text: [
          `Confirm before running ${target}:`,
          "",
          shownSummary(tool, summary),
          "",
          `Request: ${tool.method} ${buildPath(tool, args)} with ${requestArgs(args)}`,
          "",
          `Show this to the user and ask them to confirm. Only if they do, call ${target} with the same arguments plus "confirmation_token": "${token}". Use it once, with these exact arguments, within ${minutes} minutes.`,
        ].join("\n"),
      },
    ],
  };
}

/**
 * Checks a confirmed call before it runs: its token, then that the action
 * would still do what the user was shown. Returns the result to send back
 * when the call mustn't run.
 */
export async function refuseUnconfirmed(
  tool: RegisteredTool,
  args: ConfirmationArgs,
  ctx: ExecutorContext,
): Promise<CallToolResult | undefined> {
  const summarize = confirmationSummary(tool);
  if (!summarize) return errorResult(`${tool.name} has no confirmation summary configured.`);
  try {
    const confirmation = await ctx.confirmations.verify(tool.name, args);
    if ("problem" in confirmation) return errorResult(confirmation.problem);

    const { confirmation_token: _, ...confirmed } = args;
    const summary = await summarize(confirmed, confirmationLookup(ctx));
    if (await confirmation.stillCovers(summary)) return undefined;
    return errorResult(
      [
        `${tool.name} didn't run: what it would do has changed since the user confirmed. Now:`,
        "",
        shownSummary(tool, summary),
        "",
        `If that is still wanted, call ${tool.name}_prepare again and get the user's confirmation.`,
      ].join("\n"),
    );
  } catch (error) {
    return confirmationFailure(error);
  }
}
