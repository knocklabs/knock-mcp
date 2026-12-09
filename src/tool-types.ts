/**
 * Shapes shared by the generated tool definitions (src/generated), their
 * overrides (src/overrides) and the registry that merges them.
 */

/** A JSON Schema, as tools/list serves it. Loosely typed on purpose. */
export type JSONSchema = { [key: string]: unknown };

/** Shared schema definitions, by API and name. */
export type SharedDefs = Record<KnockApi, Record<string, JSONSchema>>;

/** The API a generated tool calls. */
export type KnockApi = "mapi" | "api";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ToolAnnotations {
  readOnlyHint: boolean;
  destructiveHint: boolean;
  idempotentHint: boolean;
  openWorldHint: boolean;
}

/** Where each tool argument goes in the HTTP request. */
export interface ArgumentMap {
  path: string[];
  query: string[];
  /**
   * `flat`: the listed body fields sit at the top level next to path and query
   * arguments. `nested`: the whole body is the `body` argument.
   */
  body?: { mode: "flat"; fields: string[] } | { mode: "nested" };
}

/** Where a tool's call goes: everything the executor needs. */
export interface ToolRequest {
  api: KnockApi;
  operationId: string;
  method: HttpMethod;
  path: string;
  args: ArgumentMap;
}

/**
 * One tool per OpenAPI operation, spec-derived only. Written by
 * scripts/generate-tools.ts to src/generated/raw; the worker never loads it.
 */
export interface GeneratedTool {
  api: KnockApi;
  name: string;
  operationId: string;
  method: HttpMethod;
  path: string;
  title: string;
  description: string;
  /** OpenAPI tags, in spec order. The toolset comes from these (src/overrides/toolsets.ts). */
  tags: string[];
  inputSchema: JSONSchema;
  args: ArgumentMap;
  /** Rule-derived hints (see the generator). An override can replace them. */
  annotations: ToolAnnotations;
  /** Why the generator leaves the tool out by default, if it does. */
  excluded?: string;
}

/**
 * A tool as the worker serves it: generated, with its override applied and
 * large fields summarized. Written by scripts/generate-tools.ts to
 * src/generated/tools, one file per tool, so a diff shows what clients see.
 */
export interface BuiltTool {
  name: string;
  title: string;
  description: string;
  toolset: string;
  annotations: ToolAnnotations;
  /** What tools/list serves. */
  inputSchema: JSONSchema;
  /** Fields summarized in inputSchema, served in full by get_tool_schema. */
  summarizedFields?: string[];
  /**
   * The full input schema, when inputSchema is summarized: what tools/call
   * validates. Its `$defs` are left out and shared across tools, in
   * src/generated/defs; `definitions` names the ones it uses.
   */
  fullInputSchema?: JSONSchema;
  definitions?: string[];
  request: ToolRequest;
}
