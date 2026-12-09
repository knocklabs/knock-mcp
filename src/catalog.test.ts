import { describe, expect, it } from "vitest";

import { TOOLSETS } from "./overrides/toolsets";
import { getGeneratedCatalog, selectTools } from "./registry";
import { resolveSessionConfig } from "./session-config";
import type { JSONSchema } from "./tool-types";

/**
 * The default session lists every tool. Code-mode clients search the list
 * rather than load it, but clients that load it need it to stay affordable.
 */
const DEFAULT_SESSION_BUDGET = 100_000;

/** No listed schema should come near the client limit once summarized. */
const MAX_LISTED_SCHEMA_CHARS = 9_000;

const listed = getGeneratedCatalog();

describe("the built tools", () => {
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

  it("leaves inline channel data and preferences out of recipient-shaped inputs", () => {
    for (const name of ["trigger_workflow", "create_schedules", "identify_user", "set_object"]) {
      const schema = JSON.stringify(listed.find((e) => e.name === name)!.inputSchema);
      expect(schema, name).not.toContain('"channel_data"');
      expect(schema, name).not.toContain("PreferenceSetRequest");
    }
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
