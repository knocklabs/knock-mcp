import { describe, expect, it } from "vitest";

import { MAX_SCHEMA_CHARS, builtEntry } from "../../src/catalog";
import { UPSERT } from "../../src/overrides/helpers";
import type { GeneratedTool, SharedDefs } from "../../src/tool-types";
import { mergeAll, mergeTool, toBuiltTool } from "./merge";

/** A tool large enough that its steps get summarized. */
const bigTool = (name: string, stepDescription = "A step."): GeneratedTool => ({
  api: "mapi",
  name,
  operationId: name,
  method: "PUT",
  path: "/v1/things/{key}",
  title: "Upsert a thing",
  description: "Upserts a thing.",
  tags: ["Workflows"],
  inputSchema: {
    type: "object",
    required: ["key"],
    properties: {
      key: { type: "string" },
      steps: { type: "array", items: { $ref: "#/$defs/Step" } },
    },
    $defs: {
      Step: {
        type: "object",
        description: stepDescription,
        properties: { c: { $ref: "#/$defs/Condition" } },
      },
      Condition: { type: "object", description: "x".repeat(10_000) },
    },
  },
  args: { path: ["key"], query: [], body: { mode: "flat", fields: ["steps"] } },
  annotations: {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: true,
    openWorldHint: true,
  },
});

describe("toBuiltTool", () => {
  it("leaves shared definitions out of the built file and round-trips", () => {
    const merged = mergeTool(bigTool("upsert_thing"), { annotations: UPSERT });
    expect(merged.summarizedFields).toEqual(["steps"]);
    const { source: _, excluded: __, ...runtime } = merged;
    const defs: SharedDefs = { mapi: {}, api: {} };
    const built = toBuiltTool(merged, defs);
    expect(built.fullInputSchema?.$defs).toBeUndefined();
    expect(built.definitions).toEqual(["Condition", "Step"]);
    expect(Object.keys(defs.mapi).sort()).toEqual(built.definitions);
    expect(builtEntry(built, defs)).toEqual(runtime);
  });

  it("refuses two tools that disagree on a shared definition", () => {
    const defs: SharedDefs = { mapi: {}, api: {} };
    toBuiltTool(mergeTool(bigTool("upsert_a"), { annotations: UPSERT }), defs);
    const other = mergeTool(bigTool("upsert_b", "Another step."), { annotations: UPSERT });
    expect(() => toBuiltTool(other, defs)).toThrow(/definition Step differs/);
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
