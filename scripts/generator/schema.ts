/**
 * Converts OpenAPI 3.0 schemas to the JSON Schema that tools/list serves,
 * slimming them on the way: examples, titles, vendor extensions and other
 * OpenAPI-only keywords go, `nullable` becomes a `null` type, and component
 * refs point at `$defs` that hold only the components a tool reaches.
 */
import type { JSONSchema } from "../../src/tool-types";

export type OpenApiDoc = {
  openapi: string;
  paths: Record<string, Record<string, unknown>>;
  components?: { schemas?: Record<string, JSONSchema> };
};

const COMPONENT_PREFIX = "#/components/schemas/";

/** Keywords that only document or only mean something to OpenAPI tooling. */
const DROPPED_KEYWORDS = new Set([
  "example",
  "examples",
  "title",
  "externalDocs",
  "discriminator",
  "xml",
  "deprecated",
  "readOnly",
  "writeOnly",
  "nullable",
]);

/** Relative docs links in the specs are relative to docs.knock.app. */
export function absoluteDocsLinks(text: string): string {
  return text.replace(/\]\(\//g, "](https://docs.knock.app/");
}

/**
 * Converts schemas from one spec. Components are converted once and shared;
 * `collectDefs` gathers the ones a converted schema reaches.
 */
export class SchemaConverter {
  private readonly converted = new Map<string, JSONSchema>();
  private readonly refs = new Map<string, Set<string>>();

  constructor(private readonly doc: OpenApiDoc) {}

  component(name: string): JSONSchema {
    const schema = this.doc.components?.schemas?.[name];
    if (!schema) throw new Error(`Unknown component schema: ${name}`);
    return schema;
  }

  /** Follows a top-level component ref, once. */
  resolve(schema: JSONSchema): JSONSchema {
    const ref = schema.$ref;
    if (typeof ref === "string" && ref.startsWith(COMPONENT_PREFIX)) {
      return this.component(ref.slice(COMPONENT_PREFIX.length));
    }
    return schema;
  }

  convert(schema: unknown, found: Set<string> = new Set()): JSONSchema {
    return convertNode(schema, (name) => {
      found.add(name);
      this.convertComponent(name);
    }) as JSONSchema;
  }

  private convertComponent(name: string): void {
    if (this.converted.has(name)) return;
    // Placeholder first, so recursive components terminate.
    this.converted.set(name, {});
    const found = new Set<string>();
    this.converted.set(name, this.convert(this.component(name), found));
    this.refs.set(name, found);
  }

  /** The `$defs` for components named directly in a schema, and everything they reach. */
  collectDefs(direct: Iterable<string>): Record<string, JSONSchema> {
    const seen = new Set<string>();
    const queue = [...direct];
    while (queue.length) {
      const name = queue.shift()!;
      if (seen.has(name)) continue;
      seen.add(name);
      this.convertComponent(name);
      queue.push(...(this.refs.get(name) ?? []));
    }
    const defs: Record<string, JSONSchema> = {};
    for (const name of [...seen].sort()) defs[name] = this.converted.get(name)!;
    return defs;
  }
}

function convertNode(node: unknown, onRef: (name: string) => void): unknown {
  if (Array.isArray(node)) return node.map((item) => convertNode(item, onRef));
  if (!node || typeof node !== "object") return node;
  const schema = node as JSONSchema;

  if (typeof schema.$ref === "string") {
    const ref = schema.$ref;
    if (!ref.startsWith(COMPONENT_PREFIX)) throw new Error(`Unsupported $ref: ${ref}`);
    const name = ref.slice(COMPONENT_PREFIX.length);
    onRef(name);
    const out: JSONSchema = { $ref: `#/$defs/${name}` };
    if (typeof schema.description === "string") {
      out.description = absoluteDocsLinks(schema.description);
    }
    return withNullable(out, schema);
  }

  const out: JSONSchema = {};
  for (const [key, value] of Object.entries(schema)) {
    if (DROPPED_KEYWORDS.has(key) || key.startsWith("x-")) continue;
    switch (key) {
      case "properties": {
        const properties: JSONSchema = {};
        for (const [name, child] of Object.entries(value as JSONSchema)) {
          // A read-only property is never sent in a request.
          if ((child as JSONSchema)?.readOnly === true) continue;
          properties[name] = convertNode(child, onRef);
        }
        out.properties = properties;
        break;
      }
      case "required": {
        const properties = schema.properties as JSONSchema | undefined;
        const required = (value as string[]).filter(
          (name) => (properties?.[name] as JSONSchema | undefined)?.readOnly !== true,
        );
        if (required.length) out.required = required;
        break;
      }
      case "items":
      case "not":
        out[key] = convertNode(value, onRef);
        break;
      case "additionalProperties":
        out[key] = typeof value === "object" ? convertNode(value, onRef) : value;
        break;
      case "anyOf":
      case "oneOf":
      case "allOf":
        out[key] = (value as unknown[]).map((item) => convertNode(item, onRef));
        break;
      case "description":
        out[key] = absoluteDocsLinks(String(value));
        break;
      default:
        out[key] = value;
    }
  }

  // OpenAPI 3.0 writes "or null" as an anyOf branch holding only `nullable: true`.
  if (schema.nullable === true && Object.keys(out).every((key) => key === "description")) {
    return { ...out, type: "null" };
  }
  return withNullable(out, schema);
}

function withNullable(out: JSONSchema, source: JSONSchema): JSONSchema {
  if (source.nullable !== true) return out;
  if (typeof out.type === "string") {
    const next: JSONSchema = { ...out, type: [out.type, "null"] };
    if (Array.isArray(out.enum) && !out.enum.includes(null)) next.enum = [...out.enum, null];
    return next;
  }
  if (Array.isArray(out.type)) {
    return out.type.includes("null") ? out : { ...out, type: [...out.type, "null"] };
  }
  const { description, ...rest } = out;
  return {
    ...(description !== undefined ? { description } : {}),
    anyOf: [rest, { type: "null" }],
  };
}

/**
 * Merges a union of object schemas into one object whose fields are all
 * optional. Some clients (Copilot) reject top-level unions.
 */
export function flattenUnion(
  variants: JSONSchema[],
  resolve: (schema: JSONSchema) => JSONSchema,
): JSONSchema | undefined {
  const properties: JSONSchema = {};
  for (const variant of variants) {
    const resolved = resolve(variant);
    if (resolved.type !== "object" || !resolved.properties) return undefined;
    for (const [name, child] of Object.entries(resolved.properties as JSONSchema)) {
      if (!(name in properties)) properties[name] = child;
    }
  }
  return { type: "object", properties };
}
