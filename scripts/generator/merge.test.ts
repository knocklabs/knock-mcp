import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { MAX_SCHEMA_CHARS, builtEntry } from "../../src/catalog";
import { builtTools } from "../../src/generated/tools";
import { UPSERT } from "../../src/overrides/helpers";
import type { GeneratedTool, KnockApi, SharedDefs } from "../../src/tool-types";
import { mergeAll, mergeTool, toBuiltTool } from "./merge";

const rawDir = join(__dirname, "../../src/generated/raw");
const raw = Object.fromEntries(
  (["mapi", "api"] as const).map((api) => [
    api,
    readdirSync(join(rawDir, api))
      .sort()
      .map((name) => JSON.parse(readFileSync(join(rawDir, api, name), "utf8")) as GeneratedTool),
  ]),
) as Record<KnockApi, GeneratedTool[]>;
const catalog = mergeAll(raw);

describe("mergeAll", () => {
  it("lists every write tool only after its hints were reviewed in an override", () => {
    for (const entry of catalog
      .filter((e) => !e.excluded)
      .filter((e) => !e.annotations.readOnlyHint)) {
      expect(entry.excluded, entry.name).toBeUndefined();
    }
    const unreviewed = catalog.filter(
      (e) => e.excluded === "Write tool without a reviewed override",
    );
    expect(unreviewed.map((e) => e.name)).toEqual([]);
  });

  it("builds the tools the worker serves, round-tripping through the built files", () => {
    const listed = catalog.filter((e) => !e.excluded);
    expect(builtTools.map((t) => t.name).sort()).toEqual(listed.map((e) => e.name).sort());
    const upsert = listed.find((e) => e.name === "upsert_workflow")!;
    const { source: _, excluded: __, ...runtime } = upsert;
    const defs: SharedDefs = { mapi: {}, api: {} };
    const built = toBuiltTool(upsert, defs);
    expect(built.fullInputSchema?.$defs).toBeUndefined();
    expect(built.definitions).toContain("WorkflowEmailStep");
    expect(Object.keys(defs.mapi).sort()).toEqual(built.definitions);
    expect(builtEntry(built, defs)).toEqual(runtime);
  });

  it("refuses two tools that disagree on a shared definition", () => {
    const [a, b] = ["upsert_workflow", "validate_workflow"].map(
      (name) => catalog.find((e) => e.name === name)!,
    );
    const defs: SharedDefs = { mapi: {}, api: {} };
    toBuiltTool(a, defs);
    const changed = {
      ...b,
      inputSchema: {
        ...b.inputSchema,
        $defs: { ...(b.inputSchema.$defs as object), Condition: { type: "string" } },
      },
    };
    expect(() => toBuiltTool(changed, defs)).toThrow(/definition Condition differs/);
  });
});

describe("mergeTool", () => {
  const write: GeneratedTool = {
    api: "mapi",
    name: "upsert_thing",
    operationId: "upsertThing",
    method: "PUT",
    path: "/v1/things/{key}",
    title: "Upsert a thing",
    description: "Upserts a thing.",
    tags: ["Workflows"],
    inputSchema: { type: "object", properties: { key: { type: "string" } }, required: ["key"] },
    args: { path: ["key"], query: [] },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true,
    },
  };

  it("leaves out a write tool until an override reviews its hints", () => {
    expect(mergeTool(write, undefined).excluded).toBe("Write tool without a reviewed override");
    expect(mergeTool(write, { description: "x" }).excluded).toBe(
      "Write tool without a reviewed override",
    );
    expect(mergeTool(write, { annotations: UPSERT }).excluded).toBeUndefined();
  });

  it("applies names, descriptions, toolsets, hints and schema trims", () => {
    const merged = mergeTool(write, {
      name: "put_thing",
      description: "Puts a thing.",
      toolset: "commits",
      annotations: { destructiveHint: false },
      inputSchema: (s) => ({ ...s, description: "trimmed" }),
    });
    expect(merged).toMatchObject({
      name: "put_thing",
      description: "Puts a thing.",
      toolset: "commits",
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
      inputSchema: { description: "trimmed" },
    });
    expect(write.inputSchema.description).toBeUndefined();
  });

  it("marks a tool exec-only when its schema is too large for tools mode", () => {
    const big = {
      ...write,
      inputSchema: { type: "object", description: "x".repeat(MAX_SCHEMA_CHARS) },
    };
    expect(mergeTool(big, { annotations: UPSERT }).execOnly).toBe(true);
  });

  it("fails on an override for a tool that no longer exists", () => {
    expect(() => mergeAll({ mapi: [], api: [] })).toThrow(/Override for unknown mapi tool/);
  });
});
