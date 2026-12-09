/**
 * Shapes shared by the generated tool definitions (src/generated), their
 * overrides (src/overrides) and the registry that merges them.
 */

/** A JSON Schema, as tools/list serves it. Loosely typed on purpose. */
export type JSONSchema = { [key: string]: unknown };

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

/** One tool per OpenAPI operation, spec-derived only. Written by scripts/generate-tools.ts. */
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
