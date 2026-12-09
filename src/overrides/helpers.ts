import type { JSONSchema, ToolAnnotations } from "../tool-types";

/**
 * Per-tool tuning, merged over the generated definition at runtime. Keyed by
 * the generated name in src/overrides/{mapi,api}.ts, so a rename doesn't
 * change the key.
 */
export interface ToolOverride {
  name?: string;
  description?: string;
  /**
   * Merged over the generated hints. A write tool is listed only once its
   * override sets this: setting it is the review.
   */
  annotations?: Partial<Omit<ToolAnnotations, "openWorldHint">>;
  toolset?: string;
  exclude?: boolean;
  /** Takes the generated input schema (a copy) and returns the one the model sees. */
  inputSchema?: (generated: JSONSchema) => JSONSchema;
}

type Hints = NonNullable<ToolOverride["annotations"]>;

// Reviewed hint presets for write tools.

/** Creates or replaces a resource with what the request says. Repeating it changes nothing. */
export const UPSERT: Hints = { readOnlyHint: false, destructiveHint: true, idempotentHint: true };
/** Deletes or archives. Repeating it changes nothing. */
export const DELETE: Hints = { readOnlyHint: false, destructiveHint: true, idempotentHint: true };
/** Creates something new each time it runs. */
export const CREATE: Hints = { readOnlyHint: false, destructiveHint: false, idempotentHint: false };
/** Does something beyond storing the request: sends, runs, promotes, discards, merges. */
export const ACTION: Hints = { readOnlyHint: false, destructiveHint: true, idempotentHint: false };
/** Changes a status or adds to a set without losing anything, such as marking a message read. */
export const STATE: Hints = { readOnlyHint: false, destructiveHint: false, idempotentHint: true };
/** Changes nothing, though it isn't a GET. */
export const READ: Hints = { readOnlyHint: true, destructiveHint: false, idempotentHint: true };

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Drops optional top-level properties. Throws on a required or missing one, so spec drift shows up. */
export function omit(schema: JSONSchema, ...names: string[]): JSONSchema {
  const next = clone(schema);
  const properties = (next.properties ?? {}) as JSONSchema;
  const required = (next.required as string[] | undefined) ?? [];
  for (const name of names) {
    if (!(name in properties)) throw new Error(`omit: no property ${name}`);
    if (required.includes(name)) throw new Error(`omit: ${name} is required`);
    delete properties[name];
  }
  return pruneDefs(next);
}

/**
 * Replaces the subschema at a JSON pointer with a plain object, whose
 * description tells the agent where to find the full shape. The API still
 * validates the full request, so a wrong guess fails with the API's own error.
 */
export function loosen(schema: JSONSchema, pointer: string, hint: string): JSONSchema {
  const next = clone(schema);
  const parts = pointer.split("/").slice(1);
  const last = parts.pop();
  if (!last) throw new Error(`loosen: bad pointer ${pointer}`);
  let node: unknown = next;
  for (const part of parts) {
    node = (node as JSONSchema | undefined)?.[part];
    if (!node || typeof node !== "object") throw new Error(`loosen: ${pointer} not found`);
  }
  const parent = node as JSONSchema;
  const current = parent[last] as JSONSchema | undefined;
  if (!current) throw new Error(`loosen: ${pointer} not found`);
  const description = [current.description, hint].filter(Boolean).join(" ");
  parent[last] = { type: "object", additionalProperties: true, description };
  return pruneDefs(next);
}

/** Removes `$defs` entries nothing reaches any more. */
export function pruneDefs(schema: JSONSchema): JSONSchema {
  const defs = schema.$defs as Record<string, JSONSchema> | undefined;
  if (!defs) return schema;
  const reached = new Set<string>();
  const visit = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object") return;
    for (const [key, value] of Object.entries(node)) {
      if (key === "$ref" && typeof value === "string" && value.startsWith("#/$defs/")) {
        const name = value.slice("#/$defs/".length);
        if (!reached.has(name)) {
          reached.add(name);
          visit(defs[name]);
        }
      } else if (key !== "$defs") {
        visit(value);
      }
    }
  };
  visit(schema);
  const kept: Record<string, JSONSchema> = {};
  for (const name of Object.keys(defs)) if (reached.has(name)) kept[name] = defs[name];
  const { $defs: _, ...rest } = schema;
  return Object.keys(kept).length ? { ...rest, $defs: kept } : rest;
}
