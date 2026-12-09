/**
 * Turns each OpenAPI operation into a data-only tool definition: its name,
 * HTTP route, input schema, argument map and rule-derived hints.
 */
import type {
  ArgumentMap,
  GeneratedTool,
  HttpMethod,
  JSONSchema,
  KnockApi,
  ToolAnnotations,
} from "../../src/tool-types";
import { SchemaConverter, absoluteDocsLinks, flattenUnion, type OpenApiDoc } from "./schema";

const METHODS: Record<string, HttpMethod> = {
  get: "GET",
  post: "POST",
  put: "PUT",
  patch: "PATCH",
  delete: "DELETE",
};

/** Cursor caps server name plus tool name at 60 characters, and the server is "knock". */
export const MAX_NAME_LENGTH = 55;
const NAME_PATTERN = /^[a-zA-Z0-9_-]+$/;

/** Query parameters only the Knock CLI uses. */
const HIDDEN_QUERY_PARAMS = new Set(["annotate", "hide_uncommitted_changes"]);

const ENVIRONMENT_FALLBACK =
  "The environment slug, such as development or production. When omitted, the account's default environment is used.";

/** The public API argument that picks which environment's secret key a call uses. */
export const PUBLIC_API_ENVIRONMENT_ARG = "environment";

/** Descriptions past this are cut: every character costs context in every session. */
const MAX_DESCRIPTION_CHARS = 1_200;

type Parameter = {
  name: string;
  in: "path" | "query" | "header" | "cookie";
  required?: boolean;
  description?: string;
  schema?: JSONSchema;
};

type Operation = {
  operationId?: string;
  summary?: string;
  description?: string;
  tags?: string[];
  deprecated?: boolean;
  parameters?: Parameter[];
  requestBody?: {
    required?: boolean;
    content?: Record<string, { schema?: JSONSchema }>;
  };
};

export function snakeCase(operationId: string): string {
  return operationId
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/** Words of a camelCase operationId, lowercased. */
function words(operationId: string): string[] {
  return snakeCase(operationId).split("_");
}

/** Verbs that do something beyond storing what the request says. */
const ACTION_VERBS = new Set([
  "run",
  "send",
  "trigger",
  "promote",
  "commit",
  "cancel",
  "merge",
  "discard",
  "rebase",
  "reset",
  "revoke",
]);

const RO: ToolAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

/**
 * Hints by rule, first match wins. The HTTP method alone is wrong for these
 * APIs: mAPI uses PUT for validation and for actions such as run and promote.
 * Overrides beat every rule, and every write tool needs a reviewed override
 * before it is listed.
 */
export function annotationsFor(
  method: HttpMethod,
  path: string,
  operationId: string,
): ToolAnnotations {
  const w = words(operationId);
  const write = (destructiveHint: boolean, idempotentHint: boolean): ToolAnnotations => ({
    readOnlyHint: false,
    destructiveHint,
    idempotentHint,
    openWorldHint: true,
  });

  if (method === "GET") return RO;
  if (
    (method === "PUT" && path.endsWith("/validate")) ||
    (method === "POST" && /\/preview[^/]*$/.test(path))
  ) {
    return RO;
  }
  if (w.some((word) => ACTION_VERBS.has(word)) || (w[0] === "bulk" && w.includes("delete"))) {
    return write(true, false);
  }
  if (method === "DELETE") return write(true, true);
  if (method === "PUT" || method === "PATCH") return write(true, true);
  if (method === "POST" && (w[0] === "create" || w[0] === "add")) return write(false, false);
  // Unknown POSTs: assume the worst until an override says otherwise.
  return write(true, false);
}

/** Why an operation is left out by default, or undefined to include it. */
export function defaultExclusion(op: Operation, api: KnockApi): string | undefined {
  const id = op.operationId ?? "";
  if (id.endsWith(" (2)")) return "Alias route of another operation";
  if (op.deprecated) return "Deprecated";
  if (/census|hightouch/i.test(id))
    return "Integration RPC endpoint, called by Census or Hightouch";
  if (op.tags?.includes("Headless accounts")) return "Headless account provisioning";
  if (api === "mapi" && id === "exchangeForApiKey")
    return "Would return a secret API key to the model";
  return undefined;
}

function describe(op: Operation): string {
  const text = absoluteDocsLinks((op.description || op.summary || "").trim());
  if (text.length <= MAX_DESCRIPTION_CHARS) return text;
  const cut = text.slice(0, MAX_DESCRIPTION_CHARS);
  const sentence = cut.lastIndexOf(". ");
  return `${sentence > MAX_DESCRIPTION_CHARS / 2 ? cut.slice(0, sentence + 1) : cut} …`;
}

export function buildTools(doc: OpenApiDoc, api: KnockApi): GeneratedTool[] {
  const converter = new SchemaConverter(doc);
  const tools: GeneratedTool[] = [];

  for (const [path, item] of Object.entries(doc.paths)) {
    for (const [key, value] of Object.entries(item)) {
      const method = METHODS[key];
      if (!method) {
        if (["parameters", "summary", "description", "servers"].includes(key)) continue;
        throw new Error(`Unknown HTTP method ${key} on ${path}`);
      }
      tools.push(buildTool(converter, api, method, path, value as Operation));
    }
  }

  const seen = new Map<string, string>();
  for (const tool of tools) {
    const clash = seen.get(tool.name);
    if (clash)
      throw new Error(`Duplicate tool name ${tool.name}: ${clash} and ${tool.operationId}`);
    seen.set(tool.name, tool.operationId);
  }
  return tools.sort((a, b) => a.name.localeCompare(b.name));
}

function buildTool(
  converter: SchemaConverter,
  api: KnockApi,
  method: HttpMethod,
  path: string,
  op: Operation,
): GeneratedTool {
  if (!op.operationId) throw new Error(`${method} ${path} has no operationId`);
  const name = snakeCase(op.operationId);
  if (name.length > MAX_NAME_LENGTH) throw new Error(`Tool name over ${MAX_NAME_LENGTH}: ${name}`);
  if (!NAME_PATTERN.test(name)) throw new Error(`Invalid tool name: ${name}`);

  const refs = new Set<string>();
  const properties: JSONSchema = {};
  const required: string[] = [];
  const args: ArgumentMap = { path: [], query: [] };

  const parameters = [...(op.parameters ?? [])];
  // Some public API operations omit path parameters that their path template names.
  for (const [, param] of path.matchAll(/\{(\w+)\}/g)) {
    if (!parameters.some((p) => p.in === "path" && p.name === param)) {
      parameters.push({ name: param, in: "path", required: true, schema: { type: "string" } });
    }
  }

  for (const param of parameters) {
    if (param.in !== "path" && param.in !== "query") continue;
    if (param.in === "query" && HIDDEN_QUERY_PARAMS.has(param.name)) continue;
    const schema = converter.convert(param.schema ?? { type: "string" }, refs);
    let description = param.description ? absoluteDocsLinks(param.description) : undefined;
    let isRequired = param.in === "path" || param.required === true;
    if (param.name === "environment" && param.in === "query") {
      // An omitted environment falls back to the account default (KNO-15178).
      isRequired = false;
      if (!description?.includes("default")) description = ENVIRONMENT_FALLBACK;
    }
    properties[param.name] = description ? { ...schema, description } : schema;
    if (isRequired) required.push(param.name);
    args[param.in].push(param.name);
  }

  const body = op.requestBody?.content?.["application/json"]?.schema;
  if (body) {
    const bodyRequired = op.requestBody?.required === true;
    let top = converter.resolve(body);
    const union = (top.anyOf ?? top.oneOf) as JSONSchema[] | undefined;
    if (union && !top.properties) {
      top = flattenUnion(union, (s) => converter.resolve(s)) ?? top;
    }
    const fields = top.type === "object" && top.properties ? Object.keys(top.properties) : [];
    const collides = fields.some((field) => field in properties || field === "body");
    if (fields.length && !collides && !top.additionalProperties) {
      const converted = converter.convert(top, refs);
      const convertedProperties = (converted.properties ?? {}) as JSONSchema;
      Object.assign(properties, convertedProperties);
      if (bodyRequired) required.push(...((converted.required as string[] | undefined) ?? []));
      args.body = { mode: "flat", fields: Object.keys(convertedProperties) };
    } else {
      properties.body = converter.convert(body, refs);
      if (bodyRequired) required.push("body");
      args.body = { mode: "nested" };
    }
  }

  if (api === "api") {
    if (PUBLIC_API_ENVIRONMENT_ARG in properties) {
      throw new Error(`${op.operationId} already has an ${PUBLIC_API_ENVIRONMENT_ARG} argument`);
    }
    properties[PUBLIC_API_ENVIRONMENT_ARG] = {
      type: "string",
      description:
        "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used.",
    };
  }

  const inputSchema: JSONSchema = { type: "object", properties };
  if (required.length) inputSchema.required = [...new Set(required)];
  const defs = converter.collectDefs(refs);
  if (Object.keys(defs).length) inputSchema.$defs = defs;

  const tool: GeneratedTool = {
    api,
    name,
    operationId: op.operationId,
    method,
    path,
    title: op.summary?.trim() || name,
    description: describe(op),
    tags: op.tags ?? [],
    inputSchema,
    args,
    annotations: annotationsFor(method, path, op.operationId),
  };
  const excluded = defaultExclusion(op, api);
  if (excluded) tool.excluded = excluded;
  return tool;
}
