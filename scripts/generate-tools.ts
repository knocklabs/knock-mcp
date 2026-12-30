/**
 * Generates one MCP tool definition per OpenAPI operation.
 *
 *   npm run generate              # fetch the specs and regenerate
 *   npm run generate -- --check   # fail if src/generated differs from what would be generated
 *
 * Output is data only: src/generated/<api>/<tool>.ts plus an index per API,
 * and the definitions summarized tools share in src/generated/defs.
 * Hand-tuned behaviour (names, descriptions, hints, toolsets, schema trims)
 * lives in src/overrides/ and is applied here, then large fields are
 * summarized (src/registry/summarize.ts), so each generated file is the tool
 * exactly as clients see it.
 *
 * The specs are fetched on demand and never committed: only the output is,
 * so every change clients see, from a spec or an override, is a diff to it.
 * src/generated/specs.lock.json records each spec's source and hash, and a
 * run says which specs changed since the last one. Set KNOCK_MAPI_OPENAPI_URL
 * or KNOCK_API_OPENAPI_URL to generate from another copy (a URL or a local
 * path, JSON or YAML).
 *
 * Runs on Node 26 type stripping, with scripts/resolve-ts.mjs resolving the
 * extensionless imports in src/ (see the generate script in package.json).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

import { apiOverrides, trimApiSchema } from "../src/overrides/api";
import { mapiOverrides, trimMapiSchema } from "../src/overrides/mapi";
import { TOOLSET_KEYS, toolsetForTag } from "../src/overrides/toolsets";
import type { Overrides, SchemaTrim } from "../src/overrides/types";
import {
  HANDWRITTEN_TOOL_NAMES,
  INPUT_SCHEMA_CHAR_LIMIT,
  assertToolName,
} from "../src/registry/rules";
import { summarizeSchema } from "../src/registry/summarize";
import type {
  GeneratedSkill,
  GeneratedTool,
  HttpMethod,
  JsonSchema,
  SharedDefs,
} from "../src/registry/types";

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type JsonObject = { [key: string]: Json };

type ApiId = "mapi" | "api";

export interface ApiConfig {
  id: ApiId;
  specUrl: string;
  /** Points at another copy of the spec: a URL or a local path, JSON or YAML. */
  specEnvVar: string;
  /** Extra exclusions beyond duplicates and deprecated operations. */
  exclude: Record<string, string>;
  /** Query params never shown to the model. */
  hiddenQueryParams: string[];
  /** Adds an optional `environment` argument used to pick the API key (public API). */
  environmentArgument: boolean;
  /** Per-tool overrides from src/overrides/, keyed by spec name. */
  overrides: Overrides;
  /** Runs on every tool's schema before its own `inputSchema` override. */
  trimAll?: SchemaTrim;
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const APIS: ApiConfig[] = [
  {
    id: "mapi",
    specUrl: "https://control.knock.app/v1/openapi",
    specEnvVar: "KNOCK_MAPI_OPENAPI_URL",
    exclude: {
      exchangeForApiKey: "Returns a secret API key to the model",
      createApiKey: "Returns a new API key's secret to the model",
      createSigningKey:
        "Returns a private signing key to the model and replaces the environment's current key",
      createHeadlessAccount: "Headless-account onboarding, not for agents in an existing account",
      createHeadlessAccountChallenge:
        "Headless-account onboarding, not for agents in an existing account",
      getHeadlessAccountStatus:
        "Headless-account onboarding, not for agents in an existing account",
      claimHeadlessAccount: "Headless-account onboarding, not for agents in an existing account",
    },
    hiddenQueryParams: ["annotate", "hide_uncommitted_changes"],
    environmentArgument: false,
    overrides: mapiOverrides,
    trimAll: trimMapiSchema,
  },
  {
    id: "api",
    specUrl: "https://api.knock.app/v1/openapi",
    specEnvVar: "KNOCK_API_OPENAPI_URL",
    exclude: {
      processCensusRpcRequest: "Census RPC endpoint, called by Census rather than by users",
      processHightouchRpcRequest:
        "Hightouch RPC endpoint, called by Hightouch rather than by users",
    },
    hiddenQueryParams: [],
    environmentArgument: true,
    overrides: apiOverrides,
    trimAll: trimApiSchema,
  },
];

const METHODS = ["get", "put", "post", "delete", "patch"] as const;

/** Schema keywords dropped from request schemas: they cost tokens and don't constrain input. */
const DROPPED_KEYWORDS = new Set([
  "example",
  "examples",
  "title",
  "xml",
  "externalDocs",
  "discriminator",
]);
/** Keywords whose value is a single subschema. */
const SCHEMA_KEYWORDS = new Set(["items", "additionalProperties", "not", "contains"]);
/** Keywords whose value is an array of subschemas. */
const SCHEMA_ARRAY_KEYWORDS = new Set(["anyOf", "oneOf", "allOf", "prefixItems"]);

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

export function toSnakeCase(operationId: string): string {
  return operationId
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();
}

interface Annotations {
  readOnlyHint: boolean;
  destructiveHint: boolean;
  idempotentHint: boolean;
  openWorldHint: boolean;
}

/**
 * Hint rules from the v2 plan. The HTTP method alone is wrong for this API
 * (mAPI uses PUT for validation and for actions), so rules run in order and
 * the first match wins. Overrides beat all of them.
 */
export function deriveAnnotations(method: string, path: string, name: string): Annotations {
  const hints = (readOnly: boolean, destructive: boolean, idempotent: boolean): Annotations => ({
    readOnlyHint: readOnly,
    destructiveHint: destructive,
    idempotentHint: idempotent,
    openWorldHint: true,
  });
  const verb = name.split("_")[0];

  if (method === "GET") return hints(true, false, true);
  if (
    (method === "PUT" && /\/validate$/.test(path)) ||
    (method === "POST" && /\/preview/.test(path))
  ) {
    return hints(true, false, true);
  }
  if (ACTION_VERBS.has(verb) || name.startsWith("bulk_delete")) return hints(false, true, false);
  if (method === "DELETE") return hints(false, true, true);
  if (method === "PUT") return hints(false, true, true);
  if (method === "POST" && (verb === "create" || verb === "add")) return hints(false, false, false);
  // Unknown write shape: assume the worst until an override says otherwise.
  return hints(false, true, false);
}

export class SpecReader {
  readonly spec: JsonObject;

  constructor(spec: JsonObject) {
    this.spec = spec;
  }

  deref(value: Json): Json {
    let current = value;
    const seen = new Set<string>();
    while (
      current &&
      typeof current === "object" &&
      !Array.isArray(current) &&
      typeof current.$ref === "string"
    ) {
      const ref = current.$ref;
      if (seen.has(ref)) throw new Error(`Circular $ref ${ref}`);
      seen.add(ref);
      current = this.resolvePointer(ref);
    }
    return current;
  }

  resolvePointer(ref: string): Json {
    if (!ref.startsWith("#/")) throw new Error(`Unsupported $ref ${ref}`);
    let node: Json = this.spec;
    for (const raw of ref.slice(2).split("/")) {
      const key = raw.replace(/~1/g, "/").replace(/~0/g, "~");
      if (!node || typeof node !== "object" || Array.isArray(node) || !(key in node)) {
        throw new Error(`Unresolvable $ref ${ref}`);
      }
      node = node[key];
    }
    return node;
  }
}

const COMPONENT_PREFIX = "#/components/schemas/";

function isObject(value: Json | undefined): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/**
 * Converts an OpenAPI 3.0 request schema into slim JSON Schema: refs point at
 * `$defs`, `nullable` becomes a null type, `oneOf` becomes `anyOf`, and
 * read-only properties, examples and titles are dropped. `refs` collects the
 * component names it reaches.
 *
 * The spec uses `oneOf` for unions the API tells apart by which fields are
 * present, so branches overlap: `{id, collection}` matches both
 * InlineIdentifyUserRequest and InlineIdentifyObjectRequest, and strict
 * `oneOf` rejects it. `anyOf` accepts what the API accepts; the API still
 * validates the request.
 */
function slimSchema(schema: Json, refs: Set<string>): Json {
  if (Array.isArray(schema)) return schema.map((item) => slimSchema(item, refs));
  if (!isObject(schema)) return schema;

  const out: JsonObject = {};
  for (const [key, value] of Object.entries(schema)) {
    if (DROPPED_KEYWORDS.has(key) || key === "nullable" || key === "readOnly") continue;
    if (key === "$ref" && typeof value === "string") {
      if (!value.startsWith(COMPONENT_PREFIX)) throw new Error(`Unsupported $ref ${value}`);
      const name = value.slice(COMPONENT_PREFIX.length);
      refs.add(name);
      out.$ref = `#/$defs/${name}`;
    } else if (key === "properties" && isObject(value)) {
      const properties: JsonObject = {};
      for (const [prop, propSchema] of Object.entries(value)) {
        if (isObject(propSchema) && propSchema.readOnly === true) continue;
        properties[prop] = slimSchema(propSchema, refs);
      }
      out.properties = properties;
    } else if (SCHEMA_KEYWORDS.has(key)) {
      out[key] = typeof value === "boolean" ? value : slimSchema(value, refs);
    } else if (SCHEMA_ARRAY_KEYWORDS.has(key) && Array.isArray(value)) {
      out[key === "oneOf" ? "anyOf" : key] = value.map((item) => slimSchema(item, refs));
    } else {
      out[key] = value;
    }
  }

  if (Array.isArray(out.required) && isObject(out.properties)) {
    const properties = out.properties;
    out.required = out.required.filter((name) => typeof name === "string" && name in properties);
    if (out.required.length === 0) delete out.required;
  }

  if (schema.nullable === true) return makeNullable(out);
  return out;
}

/** Keywords that describe a schema without constraining which values it accepts. */
const ANNOTATION_KEYWORDS = new Set(["description", "default", "deprecated", "$comment"]);

function makeNullable(schema: JsonObject): JsonObject {
  // A bare `{nullable: true}` is OpenAPI 3.0's way to write "or null", e.g.
  // `oneOf: [{$ref: X}, {nullable: true}]`. Wrapping it as `anyOf: [{}, null]`
  // would accept anything, and under oneOf it matches alongside every other
  // branch, so valid values fail with "matches more than one subschema".
  if (Object.keys(schema).every((key) => ANNOTATION_KEYWORDS.has(key))) {
    return { ...schema, type: "null" };
  }
  if (typeof schema.type === "string") {
    const nullable: JsonObject = { ...schema, type: [schema.type, "null"] };
    if (Array.isArray(schema.enum) && !schema.enum.includes(null))
      nullable.enum = [...schema.enum, null];
    return nullable;
  }
  return { anyOf: [schema, { type: "null" }] };
}

interface ObjectShape {
  properties: Record<string, Json>;
  required: string[];
  description?: string;
}

/**
 * Flattens a request body into one object shape: follows a top-level $ref,
 * merges allOf parts, and turns a top-level anyOf/oneOf into optional fields
 * (some clients, e.g. Copilot, reject top-level unions).
 */
function bodyShape(reader: SpecReader, schema: Json): ObjectShape {
  const resolved = reader.deref(schema);
  if (!isObject(resolved)) return { properties: {}, required: [] };

  const shape: ObjectShape = {
    properties: {},
    required: [],
    ...(typeof resolved.description === "string" ? { description: resolved.description } : {}),
  };
  const absorb = (part: ObjectShape, keepRequired: boolean) => {
    Object.assign(shape.properties, part.properties);
    if (keepRequired) shape.required.push(...part.required);
  };

  if (Array.isArray(resolved.allOf)) {
    for (const part of resolved.allOf) absorb(bodyShape(reader, part), true);
  }
  for (const key of ["anyOf", "oneOf"] as const) {
    const variants = resolved[key];
    if (Array.isArray(variants) && !isObject(resolved.properties)) {
      for (const variant of variants) absorb(bodyShape(reader, variant), false);
    }
  }
  if (isObject(resolved.properties)) {
    Object.assign(shape.properties, resolved.properties);
    if (Array.isArray(resolved.required)) {
      shape.required.push(...resolved.required.filter((r): r is string => typeof r === "string"));
    }
  }
  return shape;
}

interface ParameterSpec {
  name: string;
  in: "path" | "query" | "header";
  required: boolean;
  description?: string;
  schema: Json;
}

function readParameters(
  reader: SpecReader,
  pathItem: JsonObject,
  operation: JsonObject,
  path: string,
): ParameterSpec[] {
  const raw = [
    ...(Array.isArray(pathItem.parameters) ? pathItem.parameters : []),
    ...(Array.isArray(operation.parameters) ? operation.parameters : []),
  ];
  const byKey = new Map<string, ParameterSpec>();
  for (const entry of raw) {
    const param = reader.deref(entry);
    if (!isObject(param) || typeof param.name !== "string") continue;
    if (param.in !== "path" && param.in !== "query" && param.in !== "header") {
      throw new Error(
        `Unsupported parameter location ${String(param.in)} for ${param.name} on ${path}`,
      );
    }
    byKey.set(`${param.in}:${param.name}`, {
      name: param.name,
      in: param.in,
      required: param.in === "path" || param.required === true,
      ...(typeof param.description === "string" ? { description: param.description } : {}),
      schema: param.schema ?? { type: "string" },
    });
  }
  // Spec repair: some operations omit path params that appear in their template.
  for (const match of path.matchAll(/\{([^}]+)\}/g)) {
    const name = match[1];
    if (!byKey.has(`path:${name}`)) {
      byKey.set(`path:${name}`, { name, in: "path", required: true, schema: { type: "string" } });
    }
  }
  return [...byKey.values()];
}

interface ArgMap {
  path: string[];
  query: string[];
  body: string[];
  bodyMode: "none" | "flat" | "nested";
  environment: boolean;
  headers?: Record<string, string>;
}

/** A tool as the spec describes it, before overrides. */
export interface SpecTool {
  name: string;
  api: ApiId;
  operationId: string;
  method: string;
  path: string;
  title: string;
  description: string;
  tag: string;
  annotations: Annotations;
  inputSchema: JsonObject;
  args: ArgMap;
}

interface Excluded {
  operationId: string;
  method: string;
  path: string;
  reason: string;
}

function withDescription(schema: Json, description: string | undefined): Json {
  if (!description || !isObject(schema)) return schema;
  // A $ref sibling description is fine in 2020-12 and keeps the ref shared.
  return { ...schema, description };
}

export function buildTool(
  api: ApiConfig,
  reader: SpecReader,
  path: string,
  method: string,
  pathItem: JsonObject,
  operation: JsonObject,
): SpecTool {
  const operationId = operation.operationId as string;
  const name = toSnakeCase(operationId);
  const refs = new Set<string>();
  const properties: JsonObject = {};
  const required: string[] = [];
  const args: ArgMap = { path: [], query: [], body: [], bodyMode: "none", environment: false };

  const params = readParameters(reader, pathItem, operation, path);
  for (const param of params.filter((p) => p.in === "path")) {
    properties[param.name] = withDescription(slimSchema(param.schema, refs), param.description);
    required.push(param.name);
    args.path.push(param.name);
  }

  const requestBody = operation.requestBody ? reader.deref(operation.requestBody) : undefined;
  if (isObject(requestBody)) {
    const content = requestBody.content;
    const media = isObject(content) ? content["application/json"] : undefined;
    if (!isObject(media))
      throw new Error(`${operationId}: only application/json bodies are supported`);
    const shape = bodyShape(reader, media.schema ?? {});
    const bodyRequired = requestBody.required === true;
    const collides =
      Object.keys(shape.properties).some((prop) => params.some((p) => p.name === prop)) ||
      "body" in shape.properties;

    if (collides) {
      const nestedProperties: JsonObject = {};
      for (const [prop, propSchema] of Object.entries(shape.properties)) {
        if (isObject(propSchema) && propSchema.readOnly === true) continue;
        nestedProperties[prop] = slimSchema(propSchema, refs);
      }
      const nested: JsonObject = { type: "object", properties: nestedProperties };
      // readOnly properties were dropped above, so they can't stay required.
      const nestedRequired = [...new Set(shape.required)].filter((p) => p in nestedProperties);
      if (nestedRequired.length) nested.required = nestedRequired;
      properties.body = withDescription(nested, shape.description ?? "Request body.");
      if (bodyRequired) required.push("body");
      args.bodyMode = "nested";
      args.body.push("body");
    } else {
      for (const [prop, propSchema] of Object.entries(shape.properties)) {
        if (isObject(propSchema) && propSchema.readOnly === true) continue;
        properties[prop] = slimSchema(propSchema, refs);
        args.body.push(prop);
        if (bodyRequired && shape.required.includes(prop)) required.push(prop);
      }
      args.bodyMode = "flat";
    }
  }

  for (const param of params.filter((p) => p.in === "query")) {
    if (api.hiddenQueryParams.includes(param.name)) continue;
    properties[param.name] = withDescription(slimSchema(param.schema, refs), param.description);
    if (param.required) required.push(param.name);
    args.query.push(param.name);
  }

  // Header params become snake_case arguments, e.g. Idempotency-Key -> idempotency_key.
  for (const param of params.filter((p) => p.in === "header")) {
    const argName = param.name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    if (argName in properties) {
      throw new Error(`${operationId}: header ${param.name} collides with argument ${argName}`);
    }
    properties[argName] = withDescription(slimSchema(param.schema, refs), param.description);
    if (param.required) required.push(argName);
    args.headers = { ...args.headers, [argName]: param.name };
  }

  if (api.environmentArgument && !("environment" in properties)) {
    properties.environment = {
      type: "string",
      description:
        "Knock environment slug to run against, e.g. development or production. Omit to use the account's default environment.",
    };
    args.environment = true;
  }

  const inputSchema: JsonObject = { type: "object", properties, additionalProperties: false };
  if (required.length) inputSchema.required = [...new Set(required)];
  const defs = collectDefs(reader, refs);
  if (Object.keys(defs).length) inputSchema.$defs = defs;

  const httpMethod = method.toUpperCase();
  const summary = typeof operation.summary === "string" ? operation.summary : operationId;
  const description =
    typeof operation.description === "string" && operation.description.trim()
      ? operation.description.trim()
      : summary;
  const tags = Array.isArray(operation.tags) ? operation.tags : [];

  return {
    name,
    api: api.id,
    operationId,
    method: httpMethod,
    path,
    title: summary,
    description,
    tag: typeof tags[0] === "string" ? tags[0] : "Other",
    annotations: deriveAnnotations(httpMethod, path, name),
    inputSchema,
    args,
  };
}

/** Slims every component schema the tool reaches, following refs transitively. */
function collectDefs(
  reader: SpecReader,
  refs: Set<string>,
  stubs: Record<string, JsonObject> = {},
): JsonObject {
  const defs: JsonObject = {};
  const queue = [...refs];
  while (queue.length) {
    const name = queue.shift() as string;
    if (name in defs) continue;
    if (name in stubs) {
      defs[name] = stubs[name];
      continue;
    }
    const nested = new Set<string>();
    defs[name] = slimSchema(reader.resolvePointer(`${COMPONENT_PREFIX}${name}`), nested);
    for (const ref of nested) if (!(ref in defs)) queue.push(ref);
  }
  return Object.fromEntries(Object.entries(defs).sort(([a], [b]) => a.localeCompare(b)));
}

export interface SpecLock {
  source: string;
  sha256: string;
}

/** Fetches a spec, from its live URL unless the environment points at another copy. */
export async function loadSpec(
  api: Pick<ApiConfig, "specUrl" | "specEnvVar">,
): Promise<{ reader: SpecReader; lock: SpecLock }> {
  const source = process.env[api.specEnvVar] || api.specUrl;
  let text: string;
  if (/^https?:\/\//.test(source)) {
    const response = await fetch(source, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Fetching ${source} failed with ${response.status}`);
    text = await response.text();
  } else {
    text = readFileSync(source, "utf8");
  }
  const spec = (
    text.trimStart().startsWith("{") ? JSON.parse(text) : parseYaml(text)
  ) as JsonObject;
  // Hash the parsed spec, so JSON and YAML copies of one spec match.
  const sha256 = createHash("sha256").update(JSON.stringify(spec)).digest("hex");
  return { reader: new SpecReader(spec), lock: { source, sha256 } };
}

const LOCK_FILE = join("src", "generated", "specs.lock.json");

/** Says which specs changed since the last run, from the lock file. */
function compareLock(locks: Record<ApiId, SpecLock>): void {
  const path = join(ROOT, LOCK_FILE);
  const previous = existsSync(path)
    ? (JSON.parse(readFileSync(path, "utf8")) as Partial<Record<ApiId, SpecLock>>)
    : {};
  for (const api of APIS) {
    const before = previous[api.id];
    const now = locks[api.id];
    if (!before) console.log(`${api.id} spec: read from ${now.source} (no earlier lock)`);
    else if (before.sha256 === now.sha256) console.log(`${api.id} spec: unchanged (${now.source})`);
    else console.log(`${api.id} spec: CHANGED since the last generate (${now.source})`);
  }
}

function readSpecTools(
  api: ApiConfig,
  reader: SpecReader,
): { tools: SpecTool[]; excluded: Excluded[] } {
  const spec = reader.spec;
  const tools: SpecTool[] = [];
  const excluded: Excluded[] = [];
  const paths = isObject(spec.paths) ? spec.paths : {};

  for (const [path, pathItem] of Object.entries(paths)) {
    if (!isObject(pathItem)) continue;
    for (const [key, operation] of Object.entries(pathItem)) {
      if (key === "parameters" || !isObject(operation)) continue;
      if (!(METHODS as readonly string[]).includes(key))
        throw new Error(`Unknown HTTP method ${key} on ${path}`);
      const operationId = operation.operationId;
      if (typeof operationId !== "string")
        throw new Error(`Missing operationId on ${key.toUpperCase()} ${path}`);
      const record = { operationId, method: key.toUpperCase(), path };

      if (/ \(\d+\)$/.test(operationId)) {
        excluded.push({ ...record, reason: "Duplicate alias route of another operation" });
      } else if (operation.deprecated === true) {
        excluded.push({ ...record, reason: "Deprecated" });
      } else if (api.exclude[operationId]) {
        excluded.push({ ...record, reason: api.exclude[operationId] });
      } else {
        tools.push(buildTool(api, reader, path, key, pathItem, operation));
      }
    }
  }

  tools.sort((a, b) => a.name.localeCompare(b.name));
  excluded.sort((a, b) => a.operationId.localeCompare(b.operationId));
  return { tools, excluded };
}

/** Minutes a confirmation token stays valid; the executor enforces it (src/http/confirmations.ts). */
const CONFIRMATION_MINUTES = 15;

/**
 * Splits a tool that needs confirmation into a read-only `<name>_prepare`
 * tool, which summarizes the action and returns a token, and the tool itself,
 * which then requires `confirmation_token`. Clients can allow the prepare
 * step freely and still ask before the action.
 */
function withConfirmation(
  tool: GeneratedTool,
  owners: Map<string, string>,
  api: ApiId,
): GeneratedTool[] {
  const prepareName = `${tool.name}_prepare`;
  assertToolName(prepareName, `${api}.${tool.operationId}`);
  const owner = owners.get(prepareName);
  if (owner)
    throw new Error(
      `Tool name ${prepareName} is used by both ${owner} and ${api}.${tool.operationId}`,
    );
  owners.set(prepareName, `${api}.${tool.operationId} (prepare)`);

  const properties = (tool.inputSchema.properties ?? {}) as Record<string, unknown>;
  const required = (tool.inputSchema.required ?? []) as string[];
  const target: GeneratedTool = {
    ...tool,
    description: `${tool.description}\n\nNeeds confirmation: call ${prepareName} first, show the user what it returns, and only call this tool once they confirm, with the same arguments plus the confirmation_token it gave.`,
    inputSchema: {
      ...tool.inputSchema,
      properties: {
        ...properties,
        confirmation_token: {
          type: "string",
          description: `The token from ${prepareName}, after the user confirms. Use it once, with these exact arguments, within ${CONFIRMATION_MINUTES} minutes.`,
        },
      },
      required: [...required, "confirmation_token"],
    },
    confirm: true,
  };
  const prepare: GeneratedTool = {
    ...tool,
    name: prepareName,
    // Keyed like its tool, so the runtime finds the override's confirmation summary.
    specName: tool.specName,
    title: `Prepare: ${tool.title}`,
    description: `Step 1 of 2 for ${tool.name}. Checks the arguments, looks up what the action will affect, and returns a summary and a confirmation_token. Changes nothing. Show the summary to the user; only if they confirm, call ${tool.name} with the same arguments and the token.`,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    prepares: tool.name,
  };
  return [target, prepare];
}

/**
 * Merges each spec tool with its override and returns the tools clients see.
 * Throws on anything a reviewer must fix: an override for a tool the spec no
 * longer generates, a bad or duplicate name, or an unknown toolset. Write
 * tools without a reviewed override (and excluded ones) are left out.
 * `owners` tracks names across APIs and starts with the reserved hand-written names.
 */
export function applyOverrides(
  api: Pick<ApiConfig, "id" | "overrides" | "trimAll">,
  specTools: SpecTool[],
  owners: Map<string, string> = new Map(
    HANDWRITTEN_TOOL_NAMES.map((n) => [n, "hand-written tools"]),
  ),
): { tools: GeneratedTool[]; excluded: Excluded[] } {
  const specNames = new Set(specTools.map((t) => t.name));
  for (const key of Object.keys(api.overrides)) {
    if (!specNames.has(key)) {
      throw new Error(
        `src/overrides/${api.id}.ts overrides ${key}, which the ${api.id} spec no longer generates`,
      );
    }
  }

  const tools: GeneratedTool[] = [];
  const excluded: Excluded[] = [];
  for (const spec of specTools) {
    const override = api.overrides[spec.name] ?? {};
    const record = { operationId: spec.operationId, method: spec.method, path: spec.path };
    if (override.exclude) {
      excluded.push({ ...record, reason: "Excluded by override" });
      continue;
    }
    if (!spec.annotations.readOnlyHint && !override.annotations) {
      excluded.push({ ...record, reason: "Write tool without a reviewed override" });
      continue;
    }

    const name = override.name ?? spec.name;
    assertToolName(name, `${api.id}.${spec.operationId}`);
    const owner = owners.get(name);
    if (owner)
      throw new Error(
        `Tool name ${name} is used by both ${owner} and ${api.id}.${spec.operationId}`,
      );
    owners.set(name, `${api.id}.${spec.operationId}`);

    const toolset = override.toolset ?? toolsetForTag(api.id, spec.tag);
    if (!TOOLSET_KEYS.has(toolset)) throw new Error(`${name}: unknown toolset ${toolset}`);

    const generated = spec.inputSchema as JsonSchema;
    const trimmedAll = api.trimAll ? api.trimAll(generated) : generated;
    const inputSchema = override.inputSchema ? override.inputSchema(trimmedAll) : trimmedAll;
    const schemaText = JSON.stringify(inputSchema);

    const tool: GeneratedTool = {
      name,
      specName: spec.name,
      api: api.id,
      operationId: spec.operationId,
      method: spec.method as HttpMethod,
      path: spec.path,
      title: spec.title,
      description: override.description ?? spec.description,
      toolset,
      annotations: { ...spec.annotations, ...override.annotations },
      inputSchema,
      args: spec.args,
      trimmed: schemaText !== JSON.stringify(generated),
      execOnly: schemaText.length >= INPUT_SCHEMA_CHAR_LIMIT,
      ...(override.response ? { response: override.response } : {}),
    };
    if (override.confirm) tools.push(...withConfirmation(tool, owners, api.id));
    else tools.push(tool);
  }
  tools.sort((a, b) => a.name.localeCompare(b.name));
  excluded.sort((a, b) => a.operationId.localeCompare(b.operationId));
  return { tools, excluded };
}

/**
 * Summarizes a tool's large fields for tools/list (see src/registry/summarize.ts),
 * keeping the full schema for tools/call and get_tool_schema. Runs after the
 * overrides, so it only catches what their trims leave large.
 */
export function summarizeTool(tool: GeneratedTool): GeneratedTool {
  const { schema, summarized } = summarizeSchema(tool.name, tool.inputSchema);
  if (!summarized.length) return tool;
  return {
    ...tool,
    inputSchema: schema,
    execOnly: JSON.stringify(schema).length >= INPUT_SCHEMA_CHAR_LIMIT,
    summarizedFields: summarized,
    fullInputSchema: tool.inputSchema,
  };
}

/**
 * Moves the `$defs` of summarized tools' full schemas into `defs`, written
 * once per API, and names the ones each tool uses. Overrides trim per tool,
 * so two tools can hold different definitions under one name: a tool whose
 * definitions disagree with ones already shared keeps its own inline.
 */
export function shareDefs(tools: GeneratedTool[], api: ApiId, defs: SharedDefs): GeneratedTool[] {
  return tools.map((tool) => {
    if (!tool.fullInputSchema) return tool;
    const { $defs, ...full } = tool.fullInputSchema as { $defs?: Record<string, JsonSchema> };
    if (!$defs) return tool;
    const shared = defs[api];
    const agrees = Object.entries($defs).every(
      ([name, def]) => !shared[name] || JSON.stringify(shared[name]) === JSON.stringify(def),
    );
    if (!agrees) return tool;
    for (const [name, def] of Object.entries($defs)) shared[name] = def;
    return { ...tool, fullInputSchema: full, definitions: Object.keys($defs).sort() };
  });
}

/** Skill files the learn tool returns whole, so keep each one readable in a single result. */
// Embedded schemas are compact JSON: the model reads it as well as indented JSON, for fewer tokens.
const MAX_SKILL_FILE_CHARS = 40_000;
const SKILL_NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * `<!-- schema: api PreferenceSetRequest -->` embeds a slimmed component as a
 * JSON block. `<!-- schema-files: mapi WorkflowStep -->` writes one file per
 * variant of a union into `references/` and lists them. `| stub Name=topic ...`
 * (or `Name=topic/references/file.md`) swaps a nested component for a pointer
 * to another learn topic or file, to keep a file small. On schema-files, `| only Name ...`
 * (before any stub list) keeps just the named variants. Directives work in
 * SKILL.md and in a skill's other .md files. INCLUDE runs first.
 */
const DIRECTIVE =
  /<!--\s*(schema|schema-files):\s*(api|mapi)\s+([A-Za-z0-9_]+)(?:\s*\|\s*only\s+([^|>]*?))?(?:\s*\|\s*stub\s+([^>]*?))?\s*-->/g;

/** `<!-- include: workflows/references/email.md -->` inlines another skill's source file, so two topics can share one. */
const INCLUDE = /<!--\s*include:\s*([a-z0-9-]+\/references\/[A-Za-z0-9_-][A-Za-z0-9._-]*)\s*-->/g;

/** A skill's supporting files live here, as in the Agent Skills layout; paths are relative to the skill. */
const REFERENCES_DIR = "references";

/** Splits a stub target, `topic` or `topic/references/file.md`, into the topic and the file path. */
function splitStubTarget(target: string): { topic: string; file?: string } {
  const [topic, ...rest] = target.split("/");
  return { topic, file: rest.length ? rest.join("/") : undefined };
}

/** `topic` or `topic/references/file`: where a stubbed component is described. */
function stubSchema(target: string): JsonObject {
  const { topic, file } = splitStubTarget(target);
  return {
    type: "object",
    additionalProperties: true,
    description: file
      ? `Described by the learn topic "${topic}", file "${file}".`
      : `Described by the learn topic "${topic}".`,
  };
}

/** A component as a standalone schema: slimmed, with the components it reaches in $defs. */
export function componentSchema(
  reader: SpecReader,
  name: string,
  stubs: Record<string, string> = {},
): JsonObject {
  const refs = new Set<string>();
  const root = slimSchema(reader.resolvePointer(`${COMPONENT_PREFIX}${name}`), refs) as JsonObject;
  const stubSchemas = Object.fromEntries(
    Object.entries(stubs).map(([component, topic]) => [component, stubSchema(topic)]),
  );
  const defs = collectDefs(reader, refs, stubSchemas);
  return Object.keys(defs).length ? { ...root, $defs: defs } : root;
}

function firstSentence(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  const end = flat.search(/\.(\s|$)/);
  return end === -1 ? flat : flat.slice(0, end + 1);
}

function parseFrontmatter(
  text: string,
  where: string,
): { fields: Record<string, string>; body: string } {
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  if (!match) throw new Error(`${where}: SKILL.md must start with --- frontmatter`);
  const fields: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const pair = /^([a-z-]+):\s*(.*)$/.exec(line);
    if (pair) fields[pair[1]] = pair[2].trim().replace(/^["']|["']$/g, "");
  }
  return { fields, body: text.slice(match[0].length) };
}

/**
 * Bundles skills/<name>/ into Agent Skills the learn tool serves: SKILL.md
 * (frontmatter name and description) plus any other files, with schema
 * directives expanded from the specs so embedded shapes stay in
 * sync with the API.
 */
export function buildSkills(
  readers: Record<ApiId, SpecReader>,
  dir: string = join(ROOT, "skills"),
): GeneratedSkill[] {
  if (!existsSync(dir)) return [];
  const names = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const stubTargets: { topic: string; file?: string; where: string }[] = [];

  const skills = names.map((name): GeneratedSkill => {
    const where = `skills/${name}`;
    const raw = readFileSync(join(dir, name, "SKILL.md"), "utf8");
    const { fields } = parseFrontmatter(raw, where);
    if (fields.name !== name) throw new Error(`${where}: frontmatter name must be "${name}"`);
    if (!SKILL_NAME_PATTERN.test(name))
      throw new Error(`${where}: name must be lowercase words joined by hyphens`);
    if (!fields.description || fields.description.length > 1024)
      throw new Error(`${where}: description is required and at most 1024 characters`);

    const files: Record<string, string> = {};
    const expand = (text: string, at: string): string =>
      text
        .replace(INCLUDE, (_, path: string) => {
          const source = join(dir, path);
          if (!existsSync(source))
            throw new Error(`${at}: include points at skills/${path}, which doesn't exist`);
          return readFileSync(source, "utf8");
        })
        .replace(
          DIRECTIVE,
          (
            _,
            kind: string,
            api: ApiId,
            component: string,
            onlyList: string | undefined,
            stubList?: string,
          ) => {
            const only = new Set((onlyList ?? "").split(/\s+/).filter(Boolean));
            const stubs: Record<string, string> = {};
            for (const token of (stubList ?? "").split(/\s+/).filter(Boolean)) {
              const [stubName, target] = token.split("=");
              if (!stubName || !target)
                throw new Error(
                  `${at}: stub "${token}" must be Name=topic or Name=topic/references/file`,
                );
              const { topic, file } = splitStubTarget(target);
              stubs[stubName] = target;
              stubTargets.push({ topic, file, where: at });
            }
            const reader = readers[api];
            if (kind === "schema") {
              return `\`\`\`json\n${JSON.stringify(componentSchema(reader, component, stubs))}\n\`\`\``;
            }
            const union = reader.resolvePointer(`${COMPONENT_PREFIX}${component}`);
            const variants = isObject(union) ? (union.anyOf ?? union.oneOf) : undefined;
            if (!Array.isArray(variants)) throw new Error(`${at}: ${component} is not a union`);
            const names = variants.map((variant) =>
              isObject(variant) && typeof variant.$ref === "string"
                ? variant.$ref.slice(COMPONENT_PREFIX.length)
                : "",
            );
            for (const name of only) {
              if (!names.includes(name))
                throw new Error(`${at}: only lists ${name}, which isn't a variant of ${component}`);
            }
            return variants
              .filter((_, index) => !only.size || only.has(names[index]))
              .map((variant) => {
                const ref =
                  isObject(variant) && typeof variant.$ref === "string" ? variant.$ref : "";
                const variantName = ref.slice(COMPONENT_PREFIX.length);
                if (!ref.startsWith(COMPONENT_PREFIX))
                  throw new Error(`${at}: ${component} has an inline variant`);
                const schema = componentSchema(reader, variantName, stubs);
                const path = `${REFERENCES_DIR}/${variantName}.json`;
                files[path] = `${JSON.stringify(schema)}\n`;
                const description =
                  typeof schema.description === "string" ? firstSentence(schema.description) : "";
                // A link from SKILL.md; elsewhere the path, which is relative to the skill.
                const label = at.endsWith("/SKILL.md")
                  ? `[\`${variantName}.json\`](${path})`
                  : `\`${path}\``;
                return `- ${label}${description ? `: ${description}` : ""}`;
              })
              .join("\n");
          },
        );

    for (const entry of readdirSync(join(dir, name)).sort()) {
      if (entry !== "SKILL.md" && entry !== REFERENCES_DIR) {
        throw new Error(
          `${where}/${entry}: a skill holds SKILL.md and a ${REFERENCES_DIR}/ directory; move it to ${where}/${REFERENCES_DIR}/`,
        );
      }
    }
    const referencesDir = join(dir, name, REFERENCES_DIR);
    if (existsSync(referencesDir)) {
      for (const entry of readdirSync(referencesDir, { withFileTypes: true }).sort((a, b) =>
        a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
      )) {
        const file = entry.name;
        const path = `${REFERENCES_DIR}/${file}`;
        if (!entry.isFile()) {
          throw new Error(
            `${where}/${path}: ${REFERENCES_DIR}/ holds files only; move its contents up into ${where}/${REFERENCES_DIR}/`,
          );
        }
        const text = readFileSync(join(referencesDir, file), "utf8");
        files[path] = file.endsWith(".md") ? expand(text, `${where}/${path}`) : text;
      }
    }
    const content = expand(raw, `${where}/SKILL.md`);

    for (const [path, text] of [["SKILL.md", content], ...Object.entries(files)]) {
      if (text.length > MAX_SKILL_FILE_CHARS) {
        throw new Error(
          `${where}/${path} is ${text.length} characters (limit ${MAX_SKILL_FILE_CHARS}); stub nested components or split it`,
        );
      }
    }
    return { name, description: fields.description, content, files };
  });

  const byName = new Map(skills.map((skill) => [skill.name, skill]));
  for (const { topic, file, where } of stubTargets) {
    const skill = byName.get(topic);
    if (!skill) throw new Error(`${where}: stub points at unknown learn topic "${topic}"`);
    if (file && !(file in skill.files))
      throw new Error(`${where}: stub points at "${topic}/${file}", which that topic doesn't have`);
  }
  return skills;
}

/** Generated files keyed by path relative to the repo root. */
type Output = Map<string, string>;

/** Directories generation owns outright: files in them that it didn't render are stale. */
const OWNED_DIRS = ["mapi", "api", "defs"].map((dir) => join("src", "generated", dir));
/** Owned directories whose files --check compares (defs keeps its definitions a level down). */
const CHECKED_DIRS = [
  ...OWNED_DIRS,
  ...["mapi", "api"].map((api) => join("src", "generated", "defs", api)),
];

function renderSkills(skills: GeneratedSkill[], out: Output): void {
  const body = `// Generated by scripts/generate-tools.ts from skills/ and the OpenAPI specs. Do not edit.\n// Change the SKILL.md files in skills/ instead.\nimport type { GeneratedSkill } from "../registry/types";\n\nexport const skills: GeneratedSkill[] = ${JSON.stringify(skills, null, 2)};\n`;
  out.set(join("src", "generated", "skills.ts"), body);
}

const HEADER = (api: ApiId) =>
  `// Generated by scripts/generate-tools.ts from the ${api} OpenAPI spec and src/overrides/${api}.ts. Do not edit.\n// Change behaviour in src/overrides/ instead.\n`;

function renderApi(api: ApiId, tools: GeneratedTool[], excluded: Excluded[], out: Output): void {
  const dir = join("src", "generated", api);
  for (const tool of tools) {
    const body = `${HEADER(api)}import type { GeneratedTool } from "../../registry/types";\n\nconst tool: GeneratedTool = ${JSON.stringify(tool, null, 2)};\n\nexport default tool;\n`;
    out.set(join(dir, `${tool.name}.ts`), body);
  }

  const imports = tools.map((tool) => `import ${tool.name} from "./${tool.name}";`).join("\n");
  const list = tools.map((tool) => `  ${tool.name},`).join("\n");
  const excludedList = JSON.stringify(excluded, null, 2);
  const index = `${HEADER(api)}import type { ExcludedOperation, GeneratedTool } from "../../registry/types";\n\n${imports}\n\nexport const tools: GeneratedTool[] = [\n${list}\n];\n\n/** Operations the generator leaves out, with the reason. */\nexport const excluded: ExcludedOperation[] = ${excludedList};\n`;
  out.set(join(dir, "index.ts"), index);
}

const DEFS_HEADER =
  "// Generated by scripts/generate-tools.ts from the OpenAPI specs and src/overrides. Do not edit.\n";

/** Shared definitions, one file each, and an index the registry loads. */
function renderDefs(defs: SharedDefs, out: Output): void {
  const dir = join("src", "generated", "defs");
  const imports: string[] = [];
  const maps = APIS.map(({ id }) => {
    const names = Object.keys(defs[id]).sort();
    for (const name of names) {
      out.set(
        join(dir, id, `${name}.ts`),
        `${DEFS_HEADER}import type { JsonSchema } from "../../../registry/types";\n\nconst def: JsonSchema = ${JSON.stringify(defs[id][name], null, 2)};\n\nexport default def;\n`,
      );
      imports.push(`import ${id}_${name} from "./${id}/${name}";`);
    }
    return `  ${id}: {${names.map((name) => `\n    ${JSON.stringify(name)}: ${id}_${name},`).join("")}${names.length ? "\n  " : ""}},`;
  });
  out.set(
    join(dir, "index.ts"),
    `${DEFS_HEADER}import type { SharedDefs } from "../../registry/types";\n${imports.length ? "\n" : ""}${imports.join("\n")}\n\n/** Schema definitions shared by summarized tools' full schemas. */\nexport const sharedDefs: SharedDefs = {\n${maps.join("\n")}\n};\n`,
  );
}

function writeOutput(out: Output): void {
  for (const dir of OWNED_DIRS) rmSync(join(ROOT, dir), { recursive: true, force: true });
  for (const [path, body] of out) {
    mkdirSync(dirname(join(ROOT, path)), { recursive: true });
    writeFileSync(join(ROOT, path), body);
  }
}

/** Paths whose file on disk differs from what generation renders, is missing, or is stale. */
function diffOutput(out: Output): string[] {
  const problems: string[] = [];
  for (const [path, body] of out) {
    const file = join(ROOT, path);
    if (!existsSync(file)) problems.push(`missing: ${path}`);
    else if (readFileSync(file, "utf8") !== body) problems.push(`out of date: ${path}`);
  }
  for (const dir of CHECKED_DIRS) {
    if (!existsSync(join(ROOT, dir))) continue;
    for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
      if (entry.isDirectory()) continue;
      const path = join(dir, entry.name);
      if (!out.has(path)) problems.push(`stale: ${path}`);
    }
  }
  return problems;
}

async function main(): Promise<void> {
  const check = process.argv.includes("--check");
  const out: Output = new Map();

  const readers = {} as Record<ApiId, SpecReader>;
  const locks = {} as Record<ApiId, SpecLock>;
  for (const api of APIS) {
    const { reader, lock } = await loadSpec(api);
    readers[api.id] = reader;
    locks[api.id] = lock;
  }
  compareLock(locks);
  out.set(LOCK_FILE, `${JSON.stringify(locks, null, 2)}\n`);

  const owners = new Map(HANDWRITTEN_TOOL_NAMES.map((n) => [n, "hand-written tools"]));
  const defs: SharedDefs = { mapi: {}, api: {} };
  for (const api of APIS) {
    const spec = readSpecTools(api, readers[api.id]);
    const merged = applyOverrides(api, spec.tools, owners);
    const tools = shareDefs(merged.tools.map(summarizeTool), api.id, defs);
    const excluded = [...spec.excluded, ...merged.excluded].sort((a, b) =>
      a.operationId.localeCompare(b.operationId),
    );
    renderApi(api.id, tools, excluded, out);
    const summarized = tools.filter((t) => t.summarizedFields).length;
    console.log(
      `${api.id}: ${tools.length} tools (${summarized} summarized), ${excluded.length} excluded`,
    );
  }
  renderDefs(defs, out);

  const skills = buildSkills(readers);
  renderSkills(skills, out);
  console.log(`skills: ${skills.map((skill) => skill.name).join(", ") || "none"}`);

  if (!check) {
    writeOutput(out);
    return;
  }
  const problems = diffOutput(out);
  if (problems.length) {
    console.error(
      `src/generated doesn't match the generator:\n  ${problems.join("\n  ")}\nRun npm run generate.`,
    );
    process.exitCode = 1;
  } else {
    console.log("src/generated is up to date.");
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main();
}
