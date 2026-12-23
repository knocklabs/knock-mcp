/**
 * Shrinks large input schemas for tools/list, at generation time. Runs after
 * the hand-written trims in src/overrides/, so it only catches what they
 * leave large. A field whose schema is large is replaced by a typed
 * placeholder whose description says to fetch the full shape with
 * get_tool_schema (and names the learn topic, when the field had one). The
 * full schema stays on the generated tool: tools/call validates against it,
 * and get_tool_schema and exec serve it.
 */
import { pruneDefs } from "../overrides/schema";
import type { JsonSchema } from "./types";

/** The hand-written tool that serves full schemas in tools mode. */
export const SCHEMA_LOOKUP_TOOL = "get_tool_schema";

/** Schemas up to this size are listed whole: an extra round trip costs more than they do. */
export const SUMMARIZE_SCHEMA_CHARS = 9_000;

/** In a larger schema, a field whose schema (with the defs it reaches) passes this is summarized. */
export const SUMMARIZE_FIELD_CHARS = 800;

/** Object fields this deep or deeper are summarized whole rather than field by field. */
const MAX_DEPTH = 2;

const MAX_PLACEHOLDER_DESCRIPTION = 300;

/** `learn with topic "workflows"` or `learn topic "recipients"` in a trimmed field's description. */
const LEARN_TOPIC = /learn (?:with )?topic "([a-z0-9-]+)"/;

export interface SummarizedSchema {
  schema: JsonSchema;
  /** Dotted paths of the fields that were summarized, for get_tool_schema. */
  summarized: string[];
}

type Node = Record<string, unknown>;

export function summarizeSchema(tool: string, schema: JsonSchema): SummarizedSchema {
  if (JSON.stringify(schema).length <= SUMMARIZE_SCHEMA_CHARS || !schema.properties) {
    return { schema, summarized: [] };
  }
  const defs = (schema.$defs ?? {}) as Record<string, Node>;
  const summarized: string[] = [];

  const deref = (node: Node): Node => {
    let current = node;
    for (let i = 0; i < 20 && typeof current.$ref === "string"; i++) {
      current = defs[current.$ref.replace("#/$defs/", "")] ?? {};
    }
    return current;
  };
  const sizeOf = (node: Node) => JSON.stringify(pruneDefs({ ...node, $defs: defs })).length;

  const typesOf = (node: Node): string[] | undefined => {
    const resolved = deref(node);
    if (resolved.type) return [resolved.type].flat() as string[];
    const variants = (resolved.anyOf ?? resolved.oneOf) as Node[] | undefined;
    if (!variants) return resolved.properties ? ["object"] : undefined;
    const types = new Set<string>();
    for (const variant of variants) {
      const variantTypes = typesOf(variant);
      if (!variantTypes) return undefined;
      variantTypes.forEach((t) => types.add(t));
    }
    return [...types];
  };

  const placeholder = (node: Node, path: string): Node => {
    summarized.push(path);
    const resolved = deref(node);
    const original = String(node.description ?? resolved.description ?? "").trim();
    const short =
      original.length > MAX_PLACEHOLDER_DESCRIPTION
        ? `${original.slice(0, MAX_PLACEHOLDER_DESCRIPTION).trimEnd()}…`
        : original;
    // A trimmed field that points to a learn topic keeps pointing to it, even when cut short.
    const topic = LEARN_TOPIC.exec(JSON.stringify(pruneDefs({ ...node, $defs: defs })))?.[1];
    const learn =
      topic && !LEARN_TOPIC.test(short)
        ? `For how to build it, call learn with topic "${topic}".`
        : "";
    const lookup = `Full schema: call ${SCHEMA_LOOKUP_TOOL} with {"tool": "${tool}", "field": "${path}"} before building this value.`;
    const types = typesOf(node);
    const next: Node = { description: [short, lookup, learn].filter(Boolean).join(" ") };
    if (types) next.type = types.length === 1 ? types[0] : types;
    if (types?.length === 1 && types[0] === "array" && resolved.items) {
      const itemTypes = typesOf(resolved.items as Node);
      if (itemTypes) next.items = { type: itemTypes.length === 1 ? itemTypes[0] : itemTypes };
    }
    return next;
  };

  const summarizeProperties = (node: Node, prefix: string, depth: number): Node => {
    const properties = node.properties as Record<string, Node>;
    const next: Node = {};
    for (const key of ["type", "description", "required", "additionalProperties"]) {
      if (key in node && (key !== "additionalProperties" || typeof node[key] === "boolean")) {
        next[key] = node[key];
      }
    }
    next.properties = Object.fromEntries(
      Object.entries(properties).map(([name, child]) => [
        name,
        summarizeNode(child, prefix ? `${prefix}.${name}` : name, depth + 1),
      ]),
    );
    return next;
  };

  const summarizeNode = (node: Node, path: string, depth: number): Node => {
    if (sizeOf(node) <= SUMMARIZE_FIELD_CHARS) return node;
    const resolved = deref(node);
    if (resolved.properties && depth < MAX_DEPTH && !resolved.anyOf && !resolved.oneOf) {
      const nested = summarizeProperties(resolved, path, depth);
      if (node.description && !nested.description) nested.description = node.description;
      return nested;
    }
    return placeholder(node, path);
  };

  const { $defs: _, ...root } = schema;
  const result = summarizeProperties(root, "", 0);
  for (const [key, value] of Object.entries(root)) {
    if (!(key in result) && key !== "properties") result[key] = value;
  }
  return { schema: pruneDefs({ ...result, $defs: defs }), summarized };
}
