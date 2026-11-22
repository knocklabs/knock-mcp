import { Validator, type OutputUnit } from "@cfworker/json-schema";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import * as Sentry from "@sentry/cloudflare";

import type { JsonSchema, RegisteredTool } from "../registry";
import { ApiKeyExchangeError, type ApiKeyCache } from "./api-keys";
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
}

export class ToolArgumentError extends Error {}

// Keyed by schema object, so a tool's trimmed and full schemas (or two registries) never share one.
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

/**
 * Checks arguments against a tool's schema: the advertised one by default, or
 * the full one exec mode serves. The API still validates the request.
 */
export function validateArguments(
  tool: RegisteredTool,
  args: Record<string, unknown>,
  schema: JsonSchema = tool.inputSchema,
): void {
  const result = validatorFor(schema).validate(args);
  if (!result.valid) {
    throw new ToolArgumentError(
      `Invalid arguments for ${tool.name}:\n${describeErrors(result.errors)}`,
    );
  }
}

function buildPath(tool: RegisteredTool, args: Record<string, unknown>): string {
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

function errorResult(text: string): CallToolResult {
  return { content: [{ type: "text", text }], isError: true };
}

/**
 * Runs a registered tool as one HTTP request. Bad arguments and API errors
 * come back as `isError` results the model can act on; network failures throw.
 */
export async function executeTool(
  tool: RegisteredTool,
  rawArgs: unknown,
  ctx: ExecutorContext,
  options: { schema?: JsonSchema } = {},
): Promise<CallToolResult> {
  Sentry.setTag("knock.tool", tool.name);
  Sentry.setTag("knock.operation_id", `${tool.api}.${tool.operationId}`);

  const args = (rawArgs && typeof rawArgs === "object" ? rawArgs : {}) as Record<string, unknown>;
  let url: URL;
  let body: string | undefined;
  try {
    validateArguments(tool, args, options.schema);
    const base = tool.api === "mapi" ? ctx.controlBaseUrl : ctx.apiBaseUrl;
    url = new URL(`${base}${buildPath(tool, args)}`);
    for (const name of tool.args.query) appendQuery(url.searchParams, name, args[name]);
    body = buildBody(tool, args);
  } catch (error) {
    if (error instanceof ToolArgumentError) return errorResult(error.message);
    throw error;
  }

  const environment =
    tool.args.environment && typeof args.environment === "string" ? args.environment : undefined;

  const send = async (): Promise<Response> => {
    let headers: Record<string, string>;
    if (tool.api === "mapi") {
      headers = await ctx.mapiHeaders();
    } else {
      const key = await ctx.apiKeys.get(environment);
      headers = { ...ctx.clientHeaders, Authorization: `Bearer ${key}` };
    }
    if (body !== undefined) headers["Content-Type"] = "application/json";
    return fetch(url.toString(), { method: tool.method, headers, body });
  };

  let response: Response;
  try {
    response = await send();
    if (tool.api === "api" && response.status === 401) {
      // The cached key may have been rotated; exchange a fresh one and retry once.
      ctx.apiKeys.forget(environment);
      response = await send();
    }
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
