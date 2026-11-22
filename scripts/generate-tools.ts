/**
 * Generates one MCP tool definition per OpenAPI operation.
 *
 *   npm run generate              # regenerate from the committed snapshots in openapi/
 *   npm run generate -- --refresh # fetch fresh specs first, then regenerate
 *
 * Output is data only: src/generated/<api>/<tool>.ts plus an index per API.
 * Hand-tuned behaviour (names, descriptions, hints, toolsets, schema trims)
 * lives in src/overrides/ and is merged at runtime by src/registry.ts.
 *
 * Generation never touches the network unless --refresh is passed, so the
 * output is deterministic and spec changes show up as reviewable diffs.
 * Runs directly on Node 26 (type stripping): keep this file self-contained.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };

type ApiId = "mapi" | "api";

interface ApiConfig {
  id: ApiId;
  specUrl: string;
  /** Extra exclusions beyond duplicates and deprecated operations. */
  exclude: Record<string, string>;
  /** Query params never shown to the model. */
  hiddenQueryParams: string[];
  /** Adds an optional `environment` argument used to pick the API key (public API). */
  environmentArgument: boolean;
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const APIS: ApiConfig[] = [
  {
    id: "mapi",
    specUrl: "https://control.knock.app/v1/openapi",
    exclude: {
      exchangeForApiKey: "Returns a secret API key to the model",
      createHeadlessAccount: "Headless-account onboarding, not for agents in an existing account",
      createHeadlessAccountChallenge:
        "Headless-account onboarding, not for agents in an existing account",
      getHeadlessAccountStatus:
        "Headless-account onboarding, not for agents in an existing account",
      claimHeadlessAccount: "Headless-account onboarding, not for agents in an existing account",
    },
    hiddenQueryParams: ["annotate", "hide_uncommitted_changes"],
    environmentArgument: false,
  },
  {
    id: "api",
    specUrl: "https://api.knock.app/v1/openapi",
    exclude: {
      processCensusRpcRequest: "Census RPC endpoint, called by Census rather than by users",
      processHightouchRpcRequest:
        "Hightouch RPC endpoint, called by Hightouch rather than by users",
    },
    hiddenQueryParams: [],
    environmentArgument: true,
  },
];

const METHODS = ["get", "put", "post", "delete", "patch"] as const;
const MAX_NAME_LENGTH = 55;
const NAME_PATTERN = /^[a-zA-Z0-9_-]+$/;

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

class SpecReader {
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
  in: "path" | "query";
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
    if (param.in !== "path" && param.in !== "query") {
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
}

interface GeneratedTool {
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

function buildTool(
  api: ApiConfig,
  reader: SpecReader,
  path: string,
  method: string,
  pathItem: JsonObject,
  operation: JsonObject,
): GeneratedTool {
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
function collectDefs(reader: SpecReader, refs: Set<string>): JsonObject {
  const defs: JsonObject = {};
  const queue = [...refs];
  while (queue.length) {
    const name = queue.shift() as string;
    if (name in defs) continue;
    const nested = new Set<string>();
    defs[name] = slimSchema(reader.resolvePointer(`${COMPONENT_PREFIX}${name}`), nested);
    for (const ref of nested) if (!(ref in defs)) queue.push(ref);
  }
  return Object.fromEntries(Object.entries(defs).sort(([a], [b]) => a.localeCompare(b)));
}

function generateApi(api: ApiConfig): { tools: GeneratedTool[]; excluded: Excluded[] } {
  const spec = JSON.parse(
    readFileSync(join(ROOT, "openapi", `${api.id}.json`), "utf8"),
  ) as JsonObject;
  const reader = new SpecReader(spec);
  const tools: GeneratedTool[] = [];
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

function assertNames(all: GeneratedTool[]): void {
  const seen = new Map<string, string>();
  for (const tool of all) {
    if (tool.name.length > MAX_NAME_LENGTH)
      throw new Error(`Tool name ${tool.name} is over ${MAX_NAME_LENGTH} characters`);
    if (!NAME_PATTERN.test(tool.name))
      throw new Error(`Tool name ${tool.name} has characters outside [a-zA-Z0-9_-]`);
    const existing = seen.get(tool.name);
    if (existing)
      throw new Error(
        `Tool name ${tool.name} is generated by both ${existing} and ${tool.api}.${tool.operationId}`,
      );
    seen.set(tool.name, `${tool.api}.${tool.operationId}`);
  }
}

const HEADER = (api: ApiId) =>
  `// Generated by scripts/generate-tools.ts from openapi/${api}.json. Do not edit.\n// Change behaviour in src/overrides/ instead.\n`;

function writeApi(api: ApiId, tools: GeneratedTool[], excluded: Excluded[]): void {
  const dir = join(ROOT, "src", "generated", api);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  for (const tool of tools) {
    const body = `${HEADER(api)}import type { GeneratedTool } from "../../registry/types";\n\nconst tool: GeneratedTool = ${JSON.stringify(tool, null, 2)};\n\nexport default tool;\n`;
    writeFileSync(join(dir, `${tool.name}.ts`), body);
  }

  const imports = tools.map((tool) => `import ${tool.name} from "./${tool.name}";`).join("\n");
  const list = tools.map((tool) => `  ${tool.name},`).join("\n");
  const excludedList = JSON.stringify(excluded, null, 2);
  const index = `${HEADER(api)}import type { ExcludedOperation, GeneratedTool } from "../../registry/types";\n\n${imports}\n\nexport const tools: GeneratedTool[] = [\n${list}\n];\n\n/** Operations the generator leaves out, with the reason. */\nexport const excluded: ExcludedOperation[] = ${excludedList};\n`;
  writeFileSync(join(dir, "index.ts"), index);
}

async function refreshSpecs(): Promise<void> {
  for (const api of APIS) {
    const response = await fetch(api.specUrl);
    if (!response.ok) throw new Error(`Fetching ${api.specUrl} failed with ${response.status}`);
    const spec = await response.json();
    writeFileSync(join(ROOT, "openapi", `${api.id}.json`), `${JSON.stringify(spec, null, 2)}\n`);
    console.log(`Refreshed openapi/${api.id}.json`);
  }
}

async function main(): Promise<void> {
  if (process.argv.includes("--refresh")) await refreshSpecs();

  const results = APIS.map((api) => ({ api: api.id, ...generateApi(api) }));
  assertNames(results.flatMap((r) => r.tools));
  for (const { api, tools, excluded } of results) {
    writeApi(api, tools, excluded);
    console.log(`${api}: ${tools.length} tools, ${excluded.length} excluded`);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main();
}
