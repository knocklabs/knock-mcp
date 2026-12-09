/**
 * Shrinks large input schemas for tools/list. A field whose schema is large
 * (a workflow's steps, a template, inline channel data) is replaced by a
 * typed placeholder whose description says how to fetch the full shape with
 * get_tool_schema. The full schema stays on the catalog entry: tools/call
 * validates against it, and get_tool_schema and exec serve it.
 */
import { pruneDefs } from "./overrides/helpers";
import type { JSONSchema } from "./tool-types";

/** The hand-written tool that serves full schemas. */
export const SCHEMA_LOOKUP_TOOL = "get_tool_schema";

/** Schemas up to this size are listed whole. */
export const COMPACT_SCHEMA_CHARS = 3_000;

/** In a larger schema, a field whose schema (with the defs it reaches) passes this is summarized. */
export const COMPACT_FIELD_CHARS = 800;

/** Object fields this deep or deeper are summarized whole rather than field by field. */
const MAX_DEPTH = 2;

const MAX_PLACEHOLDER_DESCRIPTION = 300;

export interface CompactedSchema {
  schema: JSONSchema;
  /** Dotted paths of the fields that were summarized, for get_tool_schema. */
  summarized: string[];
}

export function compactSchema(tool: string, schema: JSONSchema): CompactedSchema {
  if (JSON.stringify(schema).length <= COMPACT_SCHEMA_CHARS || !schema.properties) {
    return { schema, summarized: [] };
  }
  const defs = (schema.$defs ?? {}) as Record<string, JSONSchema>;
  const summarized: string[] = [];

  const deref = (node: JSONSchema): JSONSchema => {
    let current = node;
    for (let i = 0; i < 20 && typeof current.$ref === "string"; i++) {
      current = defs[current.$ref.replace("#/$defs/", "")] ?? {};
    }
    return current;
  };
  const sizeOf = (node: JSONSchema) => JSON.stringify(pruneDefs({ ...node, $defs: defs })).length;

  const typesOf = (node: JSONSchema): string[] | undefined => {
    const resolved = deref(node);
    if (resolved.type) return [resolved.type].flat() as string[];
    const variants = (resolved.anyOf ?? resolved.oneOf) as JSONSchema[] | undefined;
    if (!variants) return resolved.properties ? ["object"] : undefined;
    const types = new Set<string>();
    for (const variant of variants) {
      const variantTypes = typesOf(variant);
      if (!variantTypes) return undefined;
      variantTypes.forEach((t) => types.add(t));
    }
    return [...types];
  };

  const placeholder = (node: JSONSchema, path: string): JSONSchema => {
    summarized.push(path);
    const resolved = deref(node);
    const original = String(node.description ?? resolved.description ?? "").trim();
    const short =
      original.length > MAX_PLACEHOLDER_DESCRIPTION
        ? `${original.slice(0, MAX_PLACEHOLDER_DESCRIPTION).trimEnd()}…`
        : original;
    const lookup = `Full schema: call ${SCHEMA_LOOKUP_TOOL} with {"tool": "${tool}", "field": "${path}"} before building this value.`;
    const types = typesOf(node);
    const next: JSONSchema = { description: [short, lookup].filter(Boolean).join(" ") };
    if (types) next.type = types.length === 1 ? types[0] : types;
    if (types?.length === 1 && types[0] === "array" && resolved.items) {
      const itemTypes = typesOf(resolved.items as JSONSchema);
      if (itemTypes) next.items = { type: itemTypes.length === 1 ? itemTypes[0] : itemTypes };
    }
    return next;
  };

  const compactProperties = (node: JSONSchema, prefix: string, depth: number): JSONSchema => {
    const properties = node.properties as Record<string, JSONSchema>;
    const next: JSONSchema = {};
    for (const key of ["type", "description", "required", "additionalProperties"]) {
      if (key in node && (key !== "additionalProperties" || typeof node[key] === "boolean")) {
        next[key] = node[key];
      }
    }
    next.properties = Object.fromEntries(
      Object.entries(properties).map(([name, child]) => [
        name,
        compactNode(child, prefix ? `${prefix}.${name}` : name, depth + 1),
      ]),
    );
    return next;
  };

  const compactNode = (node: JSONSchema, path: string, depth: number): JSONSchema => {
    if (sizeOf(node) <= COMPACT_FIELD_CHARS) return node;
    const resolved = deref(node);
    if (resolved.properties && depth < MAX_DEPTH && !resolved.anyOf && !resolved.oneOf) {
      const nested = compactProperties(resolved, path, depth);
      if (node.description && !nested.description) nested.description = node.description;
      return nested;
    }
    return placeholder(node, path);
  };

  const { $defs: _, ...root } = schema;
  const compacted = compactProperties(root, "", 0);
  for (const [key, value] of Object.entries(root)) {
    if (!(key in compacted) && key !== "properties") compacted[key] = value;
  }
  return { schema: pruneDefs({ ...compacted, $defs: defs }), summarized };
}
