/** Which Knock API a tool calls. */
export type ApiId = "mapi" | "api";

export type HttpMethod = "GET" | "PUT" | "POST" | "DELETE" | "PATCH";

/** A JSON Schema object. Kept loose: schemas come straight from the OpenAPI specs. */
export type JsonSchema = { [key: string]: unknown };

export interface ToolAnnotations {
  readOnlyHint: boolean;
  destructiveHint: boolean;
  idempotentHint: boolean;
  openWorldHint: boolean;
}

/** Where each tool argument goes in the HTTP request. */
export interface ArgMap {
  path: string[];
  query: string[];
  /** Body property names, or `["body"]` when the body is nested. */
  body: string[];
  bodyMode: "none" | "flat" | "nested";
  /** Public API tools take an `environment` argument that picks the API key, not a request field. */
  environment: boolean;
  /** Arguments sent as HTTP headers, by argument name, e.g. `{ idempotency_key: "Idempotency-Key" }`. */
  headers?: Record<string, string>;
}

/**
 * One tool per OpenAPI operation, written by scripts/generate-tools.ts with
 * its override from src/overrides/ already applied: this is what clients see.
 */
export interface GeneratedTool {
  name: string;
  /** The operationId in snake_case, which overrides are keyed by. Differs from `name` after a rename. */
  specName: string;
  api: ApiId;
  operationId: string;
  method: HttpMethod;
  path: string;
  title: string;
  description: string;
  toolset: string;
  annotations: ToolAnnotations;
  /** What tools/list serves: the schema after overrides, with large fields summarized. */
  inputSchema: JsonSchema;
  /** Dotted paths of the fields summarized in inputSchema, served whole by get_tool_schema. */
  summarizedFields?: string[];
  /**
   * The full input schema, when inputSchema is summarized: what tools/call
   * validates and get_tool_schema serves. When `definitions` is set, its
   * `$defs` live once per API in src/generated/defs and `definitions` names
   * the ones it uses (see fullInputSchema in src/registry).
   */
  fullInputSchema?: JsonSchema;
  definitions?: string[];
  args: ArgMap;
  /** An override changed the generated input schema. */
  trimmed: boolean;
  /** The listed schema is at or over INPUT_SCHEMA_CHAR_LIMIT, so tools mode doesn't list it. */
  execOnly: boolean;
  /** Needs a `confirmation_token` from its `<name>_prepare` tool before it runs. */
  confirm?: boolean;
  /** Set on a `<name>_prepare` tool: the tool it summarizes and issues a confirmation token for. */
  prepares?: string;
  /** Result shaping from the override (see ResponseShape in src/overrides/types.ts). */
  response?: { omit?: string[]; untrusted?: boolean };
}

export interface ExcludedOperation {
  operationId: string;
  method: string;
  path: string;
  reason: string;
}

/** An Agent Skill bundled from skills/<name>/ by scripts/generate-tools.ts. */
export interface GeneratedSkill {
  name: string;
  description: string;
  /** SKILL.md with its schema directives expanded. */
  content: string;
  /** Supporting files by path, e.g. `WorkflowDelayStep.json`. */
  files: Record<string, string>;
}

/** Schema definitions shared by summarized tools' full schemas, by API and name. */
export type SharedDefs = Record<ApiId, Record<string, JsonSchema>>;
