import { Validator, type OutputUnit } from "@cfworker/json-schema";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import * as Sentry from "@sentry/cloudflare";

import type { JsonSchema, RegisteredTool } from "../registry";
import { ApiKeyExchangeError, type ApiKeyCache } from "./api-keys";
import type { ConfirmationStore } from "./confirmations";
import { prepareAction } from "./previews";
import { appendQuery } from "./query";
import { readBody, truncateResponse } from "./response";

export interface ExecutorContext {
  controlBaseUrl: string;
  apiBaseUrl: string;
  /** Bearer token, `x-knock-client-id` and user-agent headers for the Management API. */
  mapiHeaders: () => Promise<Record<string, string>>;
  /** User-agent headers sent to the public API alongside the exchanged key. */
  clientHeaders: Record<string, string>;
  apiKeys: ApiKeyCache;
  /** One-time tokens for tools that need confirmation; one store per session. */
  confirmations: ConfirmationStore;
}

export interface ApiRequest {
  api: RegisteredTool["api"];
  method: string;
  /** Path plus any query string, e.g. `/v1/broadcasts/spring-sale?environment=development`. */
  url: string;
  body?: string;
  /** Picks the public API key; ignored for the Management API. */
  environment?: string;
}

/**
 * Sends one authenticated request: the session's token for the Management
 * API, or the environment's exchanged secret key for the public API, which is
 * re-exchanged once on a 401. Key exchange failures throw ApiKeyExchangeError.
 */
export async function sendRequest(ctx: ExecutorContext, request: ApiRequest): Promise<Response> {
  const base = request.api === "mapi" ? ctx.controlBaseUrl : ctx.apiBaseUrl;
  const send = async (): Promise<Response> => {
    let headers: Record<string, string>;
    if (request.api === "mapi") {
      headers = await ctx.mapiHeaders();
    } else {
      const key = await ctx.apiKeys.get(request.environment);
      headers = { ...ctx.clientHeaders, Authorization: `Bearer ${key}` };
    }
    if (request.body !== undefined) headers["Content-Type"] = "application/json";
    return fetch(`${base}${request.url}`, { method: request.method, headers, body: request.body });
  };
  const response = await send();
  if (request.api === "api" && response.status === 401) {
    // The cached key may have been rotated; exchange a fresh one and retry once.
    ctx.apiKeys.forget(request.environment);
    return send();
  }
  return response;
}

class ToolArgumentError extends Error {}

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

/** Checks arguments against the tool's advertised schema. The API still validates the request. */
function validateArguments(tool: RegisteredTool, args: Record<string, unknown>): void {
  const result = validatorFor(tool.inputSchema).validate(args);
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

/**
 * Runs a registered tool as one HTTP request. Bad arguments and API errors
 * come back as `isError` results the model can act on; network failures throw.
 * A `<name>_prepare` tool returns a preview and confirmation token instead,
 * and a tool that needs confirmation checks its token before sending.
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
  // A missing token gets the how-to-confirm message rather than a schema error.
  if (tool.confirm && !args.confirmation_token) {
    return errorResult(
      ctx.confirmations.consume(tool.name, args) ?? `${tool.name} needs confirmation.`,
    );
  }

  try {
    validateArguments(tool, args);
    const query = new URLSearchParams();
    for (const name of tool.args.query) appendQuery(query, name, args[name]);
    url = `${buildPath(tool, args)}${query.size ? `?${query}` : ""}`;
    body = buildBody(tool, args);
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
      const problem = ctx.confirmations.consume(tool.name, args);
      if (problem) return errorResult(problem);
    }
    response = await sendRequest(ctx, {
      api: tool.api,
      method: tool.method,
      url,
      body,
      environment,
    });
  } catch (error) {
    if (error instanceof ApiKeyExchangeError) return errorResult(error.message);
    throw error;
  }

  const result = await readBody(response);
  if (!response.ok) {
    return errorResult(
      `${tool.method} ${tool.path} failed with ${response.status}:\n${truncateResponse(result)}`,
    );
  }
  return {
    content: [{ type: "text", text: truncateResponse(result ?? { status: response.status }) }],
  };
}
