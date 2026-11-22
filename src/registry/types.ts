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
}

/** One tool per OpenAPI operation, written by scripts/generate-tools.ts. Data only. */
export interface GeneratedTool {
  name: string;
  api: ApiId;
  operationId: string;
  method: string;
  path: string;
  title: string;
  description: string;
  /** First OpenAPI tag; src/overrides/toolsets.ts maps tags to toolsets. */
  tag: string;
  annotations: ToolAnnotations;
  inputSchema: JsonSchema;
  args: ArgMap;
}

export interface ExcludedOperation {
  operationId: string;
  method: string;
  path: string;
  reason: string;
}
