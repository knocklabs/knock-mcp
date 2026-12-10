import type { JsonSchema } from "../registry/types";

type SchemaNode = Record<string, unknown>;

function isNode(value: unknown): value is SchemaNode {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

function defs(schema: SchemaNode): SchemaNode {
  return isNode(schema.$defs) ? schema.$defs : {};
}

/** Drops `$defs` entries nothing references any more. */
export function pruneDefs(schema: JsonSchema): JsonSchema {
  const all = defs(schema);
  const reachable = new Set<string>();
  const visit = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!isNode(node)) return;
    for (const [key, value] of Object.entries(node)) {
      if (key === "$defs") continue;
      if (key === "$ref" && typeof value === "string" && value.startsWith("#/$defs/")) {
        const name = value.slice("#/$defs/".length);
        if (!reachable.has(name) && name in all) {
          reachable.add(name);
          visit(all[name]);
        }
      } else {
        visit(value);
      }
    }
  };
  visit(schema);

  const out: SchemaNode = { ...schema };
  const kept = Object.fromEntries(Object.entries(all).filter(([name]) => reachable.has(name)));
  if (Object.keys(kept).length) out.$defs = kept;
  else delete out.$defs;
  return out;
}

function looseObject(description: string): SchemaNode {
  return { type: "object", additionalProperties: true, description };
}

/**
 * Replaces named `$defs` with hand-written schemas (e.g. a compact version
 * that accepts the same values), then prunes what is left unreferenced.
 */
export function replaceDefs(
  schema: JsonSchema,
  replacements: Record<string, JsonSchema>,
): JsonSchema {
  const out = clone(schema);
  const all = defs(out);
  for (const [name, replacement] of Object.entries(replacements)) {
    if (!(name in all)) throw new Error(`replaceDefs: no $defs entry ${name}`);
    all[name] = clone(replacement);
  }
  return pruneDefs(out);
}

/**
 * Like replaceDefs, but skips names the schema doesn't have. For API-wide
 * trims, where most tools have none of them.
 */
export function replacePresentDefs(
  schema: JsonSchema,
  replacements: Record<string, JsonSchema>,
): JsonSchema {
  const all = defs(schema);
  return replaceDefs(
    schema,
    Object.fromEntries(Object.entries(replacements).filter(([name]) => name in all)),
  );
}

/** Like loosenDefs, but skips names the schema doesn't have. */
export function loosenPresentDefs(
  schema: JsonSchema,
  replacements: Record<string, string>,
): JsonSchema {
  const all = defs(schema);
  return loosenDefs(
    schema,
    Object.fromEntries(Object.entries(replacements).filter(([name]) => name in all)),
  );
}

/**
 * Replaces named `$defs` with plain objects whose description points the
 * agent at the docs or the matching validate tool, then prunes what is left
 * unreferenced.
 */
export function loosenDefs(schema: JsonSchema, replacements: Record<string, string>): JsonSchema {
  return replaceDefs(
    schema,
    Object.fromEntries(
      Object.entries(replacements).map(([name, description]) => [name, looseObject(description)]),
    ),
  );
}

/**
 * Replaces the subschema at a JSON pointer (e.g. `/properties/workflow/properties/steps/items`)
 * with a plain object. The pointer follows `$ref`s into `$defs`.
 */
export function loosen(schema: JsonSchema, pointer: string, description: string): JsonSchema {
  const out = clone(schema);
  const all = defs(out);
  const segments = pointer
    .split("/")
    .slice(1)
    .map((s) => s.replace(/~1/g, "/").replace(/~0/g, "~"));
  if (!segments.length) throw new Error("loosen: empty pointer");

  let parent: SchemaNode = out;
  for (let i = 0; i < segments.length; i++) {
    parent = followRef(parent, all);
    const key = segments[i];
    if (i === segments.length - 1) {
      if (!(key in parent)) throw new Error(`loosen: nothing at ${pointer}`);
      parent[key] = looseObject(description);
      break;
    }
    const next = parent[key];
    if (!isNode(next)) throw new Error(`loosen: nothing at ${pointer}`);
    parent = next;
  }
  return pruneDefs(out);
}

function followRef(node: SchemaNode, all: SchemaNode): SchemaNode {
  let current = node;
  const seen = new Set<string>();
  while (typeof current.$ref === "string" && current.$ref.startsWith("#/$defs/")) {
    const name = current.$ref.slice("#/$defs/".length);
    if (seen.has(name)) throw new Error(`loosen: circular $ref ${name}`);
    seen.add(name);
    const target = all[name];
    if (!isNode(target)) throw new Error(`loosen: missing $defs entry ${name}`);
    current = target;
  }
  return current;
}

/**
 * Replaces every `anyOf`/`oneOf` whose branches are all `$ref`s to defs that
 * `matches` accepts (anywhere, including inside `$defs`) with `replacement`,
 * then prunes the defs left unreferenced. Use it for inline unions the spec
 * repeats across endpoints without naming them.
 */
export function replaceRefUnions(
  schema: JsonSchema,
  matches: (defName: string) => boolean,
  replacement: JsonSchema,
): JsonSchema {
  const isMatchingUnion = (node: SchemaNode): boolean =>
    ["anyOf", "oneOf"].some((key) => {
      const branches = node[key];
      return (
        Array.isArray(branches) &&
        branches.length > 0 &&
        branches.every(
          (branch) =>
            isNode(branch) &&
            typeof branch.$ref === "string" &&
            branch.$ref.startsWith("#/$defs/") &&
            matches(branch.$ref.slice("#/$defs/".length)),
        )
      );
    });
  const visit = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(visit);
    if (!isNode(node)) return node;
    if (isMatchingUnion(node)) return clone(replacement);
    return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, visit(value)]));
  };
  return pruneDefs(visit(clone(schema)) as JsonSchema);
}
