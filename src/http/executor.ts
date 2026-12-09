import type { CallToolResult } from "@modelcontextprotocol/server";

import { buildKnockMcpClientHeaders } from "../knock-client-user-agent";
import {
  getKnockApiBaseUrl,
  getKnockControlBaseUrl,
  type KnockApiUrlEnv,
} from "../knock-control-url";
import { resolveKnockAccessToken } from "../session-auth";
import type { GeneratedTool } from "../tool-types";
import type { Props } from "../types";
import { forgetPublicApiKey, getPublicApiKey, type ApiKeyEnv } from "./api-keys";
import { truncateResponse } from "./truncate";

export type ExecutorEnv = ApiKeyEnv & KnockApiUrlEnv;

/** The public API argument that picks the environment's key; never sent to the API. */
const ENVIRONMENT_ARG = "environment";

export class ToolArgumentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ToolArgumentError";
  }
}

/** Fills the path template, encoding each segment. */
export function buildPath(tool: GeneratedTool, args: Record<string, unknown>): string {
  return tool.path.replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = args[name];
    if (value === undefined || value === null || value === "") {
      throw new ToolArgumentError(`Missing required argument ${name}`);
    }
    return encodeURIComponent(String(value));
  });
}

/**
 * Query strings the way Knock's API reads them, matching its SDKs: arrays of
 * scalars as `key[]=a&key[]=b`, objects and arrays of objects with brackets.
 */
export function appendQuery(params: URLSearchParams, key: string, value: unknown): void {
  if (value === undefined || value === null) return;
  if (Array.isArray(value)) {
    const scalar = value.every((item) => item === null || typeof item !== "object");
    value.forEach((item, index) => {
      const name = scalar ? (key.endsWith("[]") ? key : `${key}[]`) : `${key}[${index}]`;
      appendQuery(params, name, item);
    });
    return;
  }
  if (typeof value === "object") {
    for (const [child, nested] of Object.entries(value))
      appendQuery(params, `${key}[${child}]`, nested);
    return;
  }
  params.append(key, String(value));
}

export function buildBody(tool: GeneratedTool, args: Record<string, unknown>): unknown {
  const body = tool.args.body;
  if (!body) return undefined;
  if (body.mode === "nested") return args.body;
  const picked: Record<string, unknown> = {};
  for (const field of body.fields) if (args[field] !== undefined) picked[field] = args[field];
  return picked;
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return "";
  if (!(response.headers.get("Content-Type") ?? "").includes("json")) return text;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Runs a generated tool: one HTTP request to the Management API or the
 * public API, with the session's credentials. Arguments were validated against
 * the full input schema already, and the API validates the request again.
 */
export async function executeGeneratedTool(
  tool: GeneratedTool,
  args: Record<string, unknown>,
  input: { env: ExecutorEnv; props: Props; signal?: AbortSignal },
): Promise<CallToolResult> {
  const { env, props, signal } = input;
  const environment =
    tool.api === "api" && typeof args[ENVIRONMENT_ARG] === "string"
      ? (args[ENVIRONMENT_ARG] as string)
      : undefined;

  let path: string;
  try {
    path = buildPath(tool, args);
  } catch (error) {
    return errorResult((error as Error).message);
  }
  const base =
    tool.api === "mapi"
      ? getKnockControlBaseUrl(env, props.site)
      : getKnockApiBaseUrl(env, props.site);
  const url = new URL(`${base}${path}`);
  for (const name of tool.args.query) appendQuery(url.searchParams, name, args[name]);

  const body = buildBody(tool, args);

  const send = async () => {
    const headers: Record<string, string> = {
      Accept: "application/json",
      ...buildKnockMcpClientHeaders(props.clientApplication),
    };
    if (tool.api === "mapi") {
      headers.Authorization = `Bearer ${await resolveKnockAccessToken(env, props)}`;
      headers["x-knock-client-id"] = props.clientId;
    } else {
      headers.Authorization = `Bearer ${await getPublicApiKey(env, props, environment)}`;
    }
    if (body !== undefined) headers["Content-Type"] = "application/json";
    return fetch(url, {
      method: tool.method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  };

  let response: Response;
  try {
    response = await send();
    if (tool.api === "api" && response.status === 401) {
      // A cached key may have been rotated or revoked since; exchange once more.
      await forgetPublicApiKey(props, environment);
      response = await send();
    }
  } catch (error) {
    return errorResult(`Request failed: ${(error as Error).message}`);
  }

  const result = await readBody(response);
  if (!response.ok) {
    const detail = typeof result === "string" ? result : JSON.stringify(result, null, 2);
    return errorResult(
      truncateResponse(`HTTP ${response.status} from ${tool.method} ${tool.path}\n${detail}`),
    );
  }
  if (result === "")
    return { content: [{ type: "text", text: `Done (HTTP ${response.status}).` }] };
  return { content: [{ type: "text", text: truncateResponse(result) }] };
}

export function errorResult(text: string): CallToolResult {
  return { content: [{ type: "text", text }], isError: true };
}
