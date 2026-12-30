import { Validator, type OutputUnit } from "@cfworker/json-schema";
import type { CallToolResult } from "@modelcontextprotocol/server";
import * as Sentry from "@sentry/cloudflare";

import { fullInputSchema, type JsonSchema, type RegisteredTool } from "../registry";
import { ApiKeyExchangeError, type ApiKeyCache } from "./api-keys";
import {
  missingToken,
  prepareAction,
  refuseUnconfirmed,
  type ConfirmationSigner,
} from "./confirmations";
import { withDashboardUrl, type DashboardLinks } from "./dashboard-links";
import { notFoundResult, recoveryHint, retryAfterMs } from "./errors";
import { appendQuery } from "./query";
import { formatResult, readBody, truncateResponse, wrapUntrusted } from "./response";

export interface ExecutorContext {
  controlBaseUrl: string;
  apiBaseUrl: string;
  /** Bearer token, `x-knock-client-id` and user-agent headers for the Management API. */
  mapiHeaders: () => Promise<Record<string, string>>;
  /** User-agent headers sent to the public API alongside the exchanged key. */
  clientHeaders: Record<string, string>;
  apiKeys: ApiKeyCache;
  /** Issues and checks tokens for tools that need confirmation, bound to the session's credential. */
  confirmations: ConfirmationSigner;
  /** Adds dashboard_url to results; unset when no dashboard URL is configured. */
  dashboard?: DashboardLinks;
  /** Learn topics this connection can read, for error hints; empty without the learn tool. */
  learnTopics?: ReadonlySet<string>;
  /** Time source for retries; tests pass a fake one. */
  clock?: Clock;
}

export interface Clock {
  now: () => number;
  sleep: (ms: number) => Promise<void>;
}

const realClock: Clock = {
  now: () => Date.now(),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};

/** How long one call may spend waiting between retries, so a tool call stays well inside client timeouts. */
export const RETRY_BUDGET_MS = 10_000;
const MAX_ATTEMPTS = 4;
/** Waits after the 1st, 2nd, 3rd failed attempt when Knock doesn't say how long. */
const BACKOFF_MS = [500, 1_000, 2_000];

/** fetch itself failed (DNS, reset connection, …), so no response came back. */
export class TransportError extends Error {
  constructor(
    readonly cause: unknown,
    /** The method of the request that failed, which may differ from the tool's (a prepare tool's lookups). */
    readonly method: string,
    readonly attempts = 1,
    /** The failure came before the request itself was sent (getting its API key), so a retry is safe. */
    readonly unsent = false,
  ) {
    super(cause instanceof Error ? cause.message : String(cause));
    this.name = "TransportError";
  }
}

export interface ApiRequest {
  api: RegisteredTool["api"];
  method: string;
  /** Path plus any query string, e.g. `/v1/broadcasts/spring-sale?environment=development`. */
  url: string;
  body?: string;
  /** Picks the public API key; ignored for the Management API. */
  environment?: string;
  /** Headers from the tool's arguments, e.g. Idempotency-Key. */
  headers?: Record<string, string>;
}

/**
 * Sends one authenticated request: the session's token for the Management
 * API, or the environment's exchanged secret key for the public API, which is
 * re-exchanged once on a 401. Key exchange failures throw ApiKeyExchangeError.
 *
 * Retries within RETRY_BUDGET_MS: a 429 after Retry-After (or a backoff when
 * it's missing), since Knock didn't process the request; and, for GETs only,
 * a request that never got a response, since a write may have been applied.
 * When retries run out, the 429 is returned and a transport failure throws
 * TransportError.
 */
export async function sendRequest(ctx: ExecutorContext, request: ApiRequest): Promise<Response> {
  const clock = ctx.clock ?? realClock;
  const deadline = clock.now() + RETRY_BUDGET_MS;
  for (let attempt = 1; ; attempt++) {
    const last = attempt >= MAX_ATTEMPTS;
    const backoff = BACKOFF_MS[attempt - 1] ?? BACKOFF_MS.at(-1)!;
    let response: Response;
    try {
      response = await sendOnce(ctx, request);
    } catch (error) {
      if (!(error instanceof TransportError)) throw error;
      // An Idempotency-Key makes a resent write return the first response instead of repeating it.
      const safe = request.method === "GET" || error.unsent || hasIdempotencyKey(request);
      if (!safe || last || clock.now() + backoff > deadline) {
        throw new TransportError(error.cause, error.method, attempt, error.unsent);
      }
      await clock.sleep(backoff);
      continue;
    }
    if (response.status !== 429 || last) return response;
    const wait = retryAfterMs(response.headers.get("Retry-After"), clock.now()) ?? backoff;
    if (clock.now() + wait > deadline) return response;
    await response.body?.cancel();
    await clock.sleep(wait);
  }
}

function hasIdempotencyKey(request: ApiRequest): boolean {
  return Object.keys(request.headers ?? {}).some(
    (name) => name.toLowerCase() === "idempotency-key",
  );
}

async function sendOnce(ctx: ExecutorContext, request: ApiRequest): Promise<Response> {
  const base = request.api === "mapi" ? ctx.controlBaseUrl : ctx.apiBaseUrl;
  const send = async (): Promise<Response> => {
    let headers: Record<string, string>;
    if (request.api === "mapi") {
      headers = await ctx.mapiHeaders();
    } else {
      let key: string;
      try {
        key = await ctx.apiKeys.get(request.environment);
      } catch (error) {
        // The exchange's own fetch failing is a transport failure; Knock rejecting it isn't.
        if (error instanceof ApiKeyExchangeError) throw error;
        throw new TransportError(error, request.method, 1, true);
      }
      headers = { ...ctx.clientHeaders, Authorization: `Bearer ${key}` };
    }
    if (request.body !== undefined) headers["Content-Type"] = "application/json";
    headers = { ...request.headers, ...headers };
    try {
      return await fetch(`${base}${request.url}`, {
        method: request.method,
        headers,
        body: request.body,
      });
    } catch (error) {
      throw new TransportError(error, request.method);
    }
  };
  const response = await send();
  if (request.api === "api" && response.status === 401) {
    // The cached key may have been rotated; exchange a fresh one and retry once.
    await ctx.apiKeys.forget(request.environment);
    await response.body?.cancel();
    return send();
  }
  return response;
}

class ToolArgumentError extends Error {}

function buildHeaders(
  tool: RegisteredTool,
  args: Record<string, unknown>,
): Record<string, string> | undefined {
  const headers: Record<string, string> = {};
  for (const [argName, header] of Object.entries(tool.args.headers ?? {})) {
    const value = args[argName];
    if (value !== undefined && value !== null) headers[header] = String(value);
  }
  return Object.keys(headers).length ? headers : undefined;
}

// Keyed by schema object, so two registries with a same-named tool never share one.
const validators = new WeakMap<JsonSchema, Validator>();

function validatorFor(schema: JsonSchema): Validator {
  let validator = validators.get(schema);
  if (!validator) {
    validator = new Validator(
      schema as ConstructorParameters<typeof Validator>[0],
      "2020-12",
      false,
    );
    validators.set(schema, validator);
  }
  return validator;
}

function describeErrors(errors: OutputUnit[]): string {
  // The validator reports every failing keyword up the tree; the deepest ones are the useful ones.
  const leaves = errors.filter(
    (e) =>
      !errors.some(
        (other) => other !== e && other.instanceLocation.startsWith(`${e.instanceLocation}/`),
      ),
  );
  const lines = [...new Set(leaves.map((e) => `${e.instanceLocation || "#"}: ${e.error}`))];
  return lines.slice(0, 8).join("\n");
}

/** Checks arguments against the tool's full schema, summarized fields included. The API still validates the request. */
function validateArguments(tool: RegisteredTool, args: Record<string, unknown>): void {
  const result = validatorFor(fullInputSchema(tool)).validate(args);
  if (!result.valid) {
    throw new ToolArgumentError(
      `Invalid arguments for ${tool.name}:\n${describeErrors(result.errors)}`,
    );
  }
}

export function buildPath(tool: RegisteredTool, args: Record<string, unknown>): string {
  return tool.path.replace(/\{([^}]+)\}/g, (_, name: string) => {
    const value = args[name];
    if (value === undefined || value === null || value === "") {
      throw new ToolArgumentError(`Missing path parameter ${name}`);
    }
    const text = String(value);
    if (text === "." || text === "..")
      throw new ToolArgumentError(`Invalid path parameter ${name}`);
    return encodeURIComponent(text);
  });
}

function buildBody(tool: RegisteredTool, args: Record<string, unknown>): string | undefined {
  if (tool.args.bodyMode === "none") return undefined;
  if (tool.args.bodyMode === "nested") {
    return args.body === undefined ? undefined : JSON.stringify(args.body);
  }
  const body: Record<string, unknown> = {};
  for (const name of tool.args.body) {
    if (args[name] !== undefined) body[name] = args[name];
  }
  return JSON.stringify(body);
}

export function errorResult(text: string): CallToolResult {
  return { content: [{ type: "text", text }], isError: true };
}

/** The result when Knock couldn't be reached, retries included. */
function transportResult(error: TransportError): CallToolResult {
  Sentry.captureException(error);
  const tries = error.attempts > 1 ? ` after ${error.attempts} attempts` : "";
  if (error.unsent) {
    return errorResult(
      `Couldn't reach Knock to get this environment's API key${tries} (${error.message}), so nothing was sent. Try again in a moment; if it keeps failing, tell the user.`,
    );
  }
  if (error.method === "GET") {
    return errorResult(
      `Couldn't reach Knock${tries} (${error.message}). Try again in a moment; if it keeps failing, tell the user.`,
    );
  }
  return errorResult(
    `Couldn't reach Knock (${error.message}), and no response came back, so this ${error.method} may or may not have been applied. Read the resource back before sending it again.`,
  );
}

/**
 * Runs a registered tool as one HTTP request. Bad arguments, API errors and
 * unreachable Knock come back as `isError` results with a hint the model can
 * act on; a GET that finds nothing is a normal result.
 * A `<name>_prepare` tool returns a summary and confirmation token instead,
 * and a tool that needs confirmation checks its token, and that the summary
 * still holds, before sending.
 */
export async function executeTool(
  tool: RegisteredTool,
  rawArgs: unknown,
  ctx: ExecutorContext,
): Promise<CallToolResult> {
  Sentry.setTag("knock.tool", tool.name);
  Sentry.setTag("knock.operation_id", `${tool.api}.${tool.operationId}`);

  const args = (rawArgs && typeof rawArgs === "object" ? rawArgs : {}) as Record<string, unknown>;
  let url: string;
  let body: string | undefined;
  let headers: Record<string, string> | undefined;
  // A missing token gets the how-to-confirm message rather than a schema error.
  if (tool.confirm && !args.confirmation_token) {
    return errorResult(missingToken(tool.name));
  }

  try {
    validateArguments(tool, args);
    const query = new URLSearchParams();
    for (const name of tool.args.query) appendQuery(query, name, args[name]);
    url = `${buildPath(tool, args)}${query.size ? `?${query}` : ""}`;
    body = buildBody(tool, args);
    headers = buildHeaders(tool, args);
  } catch (error) {
    if (error instanceof ToolArgumentError) return errorResult(error.message);
    throw error;
  }

  const environment =
    tool.args.environment && typeof args.environment === "string" ? args.environment : undefined;

  let response: Response;
  try {
    if (tool.prepares) return await prepareAction(tool, args, ctx);
    if (tool.confirm) {
      const refusal = await refuseUnconfirmed(tool, args, ctx);
      if (refusal) return refusal;
    }
    response = await sendRequest(ctx, {
      api: tool.api,
      method: tool.method,
      url,
      body,
      environment,
      ...(headers ? { headers } : {}),
    });
  } catch (error) {
    if (error instanceof ApiKeyExchangeError) return errorResult(error.message);
    if (error instanceof TransportError) return transportResult(error);
    throw error;
  }

  const result = await readBody(response);
  if (response.status === 404 && tool.method === "GET") return notFoundResult(tool, args, result);
  if (!response.ok) {
    const hint = recoveryHint(tool, response, {
      learnTopics: ctx.learnTopics ?? new Set(),
      now: (ctx.clock ?? realClock).now(),
    });
    // Public API errors can echo the values the request carried, which the account's users wrote.
    const detail = truncateResponse(result);
    const shown = tool.api === "api" || tool.response?.untrusted ? wrapUntrusted(detail) : detail;
    return errorResult(
      `${tool.method} ${tool.path} failed with ${response.status}:\n${shown}${hint ? `\n\n${hint}` : ""}`,
    );
  }
  const linked = await withDashboardUrl(
    tool,
    args,
    result ?? { status: response.status },
    ctx.dashboard,
  );
  const text = formatResult(linked, {
    omit: tool.response?.omit,
    paginates: tool.args.query.includes("after"),
    // Public API data (users, objects, tenants, messages) is written by the account's own users.
    untrusted: tool.api === "api" || tool.response?.untrusted,
  });
  return { content: [{ type: "text", text }] };
}
