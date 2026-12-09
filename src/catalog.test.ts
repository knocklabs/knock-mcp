import { describe, expect, it } from "vitest";

import { MAX_SCHEMA_CHARS, generatedCatalog, mergeTool } from "./catalog";
import { apiTools } from "./generated/api";
import { mapiTools } from "./generated/mapi";
import { UPSERT } from "./overrides/helpers";
import { TOOLSETS } from "./overrides/toolsets";
import { getGeneratedCatalog, selectTools } from "./registry";
import { resolveSessionConfig } from "./session-config";
import type { GeneratedTool, JSONSchema } from "./tool-types";

/**
 * The default session lists every tool. Code-mode clients search the list
 * rather than load it, but clients that load it need it to stay affordable.
 */
const DEFAULT_SESSION_BUDGET = 80_000;

/** No listed schema should come near the client limit once summarized. */
const MAX_LISTED_SCHEMA_CHARS = 6_000;

const catalog = generatedCatalog({ mapi: mapiTools, api: apiTools });
const listed = catalog.filter((e) => !e.excluded);

describe("the generated catalog", () => {
  it("lists every write tool only after its hints were reviewed in an override", () => {
    for (const entry of listed.filter((e) => !e.annotations.readOnlyHint)) {
      expect(entry.excluded, entry.name).toBeUndefined();
    }
    const unreviewed = catalog.filter(
      (e) => e.excluded === "Write tool without a reviewed override",
    );
    expect(unreviewed.map((e) => e.name)).toEqual([]);
  });

  it("keeps every listed schema small once large fields are summarized", () => {
    expect(listed.filter((e) => e.execOnly).map((e) => e.name)).toEqual([]);
    expect(
      listed.filter((e) => e.schemaChars > MAX_LISTED_SCHEMA_CHARS).map((e) => e.name),
    ).toEqual([]);
  });

  it("summarizes workflow steps, and points to get_tool_schema for them", () => {
    const upsert = listed.find((e) => e.name === "upsert_workflow")!;
    expect(upsert.summarizedFields).toContain("workflow.steps");
    const workflow = (upsert.listedSchema.properties as Record<string, JSONSchema>).workflow;
    const steps = (workflow.properties as Record<string, JSONSchema>).steps;
    expect(steps).toMatchObject({ type: "array", items: { type: "object" } });
    expect(steps.description).toContain('"field": "workflow.steps"');
    // The full schema is still what tools/call validates.
    expect(upsert.fullSchemaChars).toBeGreaterThan(upsert.schemaChars * 5);
  });

  it("keeps the default session, every tool, under its token budget", () => {
    const { listed: session } = selectTools(
      getGeneratedCatalog(),
      resolveSessionConfig(new URL("https://mcp.knock.app/mcp"), new Headers()),
    );
    const tokens = session.reduce((sum, e) => sum + e.tokens, 0);
    expect(session).toHaveLength(listed.length);
    // Leaves room for the hand-written tools.
    expect(tokens).toBeLessThan(DEFAULT_SESSION_BUDGET - 5_000);
  });

  it("places every tool in a known toolset", () => {
    for (const entry of listed) expect(TOOLSETS[entry.toolset], entry.name).toBeDefined();
  });

  it("renames run_workflow so it isn't mistaken for trigger_workflow", () => {
    const names = listed.map((e) => e.name);
    expect(names).toContain("run_test_workflow");
    expect(names).toContain("trigger_workflow");
    expect(names).not.toContain("run_workflow");
  });

  it("never lists the secret key exchange or headless account tools", () => {
    const names = listed.map((e) => e.name);
    expect(names).not.toContain("exchange_for_api_key");
    expect(names.filter((n) => n.includes("headless"))).toEqual([]);
  });

  it("records a stable manifest of names, hints and toolsets", () => {
    const manifest = listed
      .map((e) => {
        const { readOnlyHint: r, destructiveHint: d, idempotentHint: i } = e.annotations;
        return `${e.name} ${e.toolset} ${r ? "r" : "-"}${d ? "d" : "-"}${i ? "i" : "-"}`;
      })
      .sort();
    expect(manifest).toMatchSnapshot();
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
    expect(() => generatedCatalog({ mapi: [], api: [] })).toThrow(/Override for unknown mapi tool/);
  });
});
