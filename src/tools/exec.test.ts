import { describe, expect, it, vi } from "vitest";

import { handwrittenEntry, type CatalogEntry } from "../catalog";
import { execTools } from "./exec";
import { MAX_LOOKUP_CHARS, fieldSchema } from "./schema-lookup";

const ro = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};
const rw = {
  readOnlyHint: false,
  destructiveHint: true,
  idempotentHint: true,
  openWorldHint: true,
};

const big: CatalogEntry = handwrittenEntry({
  name: "upsert_workflow",
  title: "Upsert a workflow",
  description: "Creates or updates a workflow.",
  toolset: "workflows",
  annotations: rw,
  inputSchema: {
    type: "object",
    required: ["workflow_key"],
    properties: {
      workflow_key: { type: "string", description: "The key." },
      workflow: { $ref: "#/$defs/Workflow" },
    },
    $defs: {
      Workflow: {
        type: "object",
        properties: {
          steps: { type: "array", items: { $ref: "#/$defs/Step" } },
          padding: { description: "x".repeat(MAX_LOOKUP_CHARS) },
        },
      },
      Step: {
        type: "object",
        properties: { ref: { type: "string" }, channel: { $ref: "#/$defs/Channel" } },
      },
      Channel: { type: "object", properties: { key: { type: "string" } } },
    },
  },
});

const small: CatalogEntry = handwrittenEntry({
  name: "list_workflows",
  title: "List workflows",
  description: "Lists workflows.",
  toolset: "workflows",
  annotations: ro,
  inputSchema: { type: "object", properties: { limit: { type: "integer" } } },
});

const run = async (tool: "exec_read" | "exec_write", command: string, call = vi.fn()) => {
  const tools = execTools({ available: [big, small], call }, false);
  const result = await tools.find((t) => t.name === tool)!.run({ command }, {} as never);
  return { result, text: (result.content[0] as { text: string }).text, call };
};

describe("fieldSchema", () => {
  it("follows properties, array items and refs, keeping the defs it reaches", () => {
    expect(fieldSchema(big.inputSchema, "workflow.steps.channel")).toEqual({
      type: "object",
      properties: { key: { type: "string" } },
    });
    expect(fieldSchema(big.inputSchema, "workflow.steps")).toEqual({
      type: "array",
      items: { $ref: "#/$defs/Step" },
      $defs: big.inputSchema.$defs && {
        Step: (big.inputSchema.$defs as Record<string, unknown>).Step,
        Channel: (big.inputSchema.$defs as Record<string, unknown>).Channel,
      },
    });
    expect(fieldSchema(big.inputSchema, "workflow.nope")).toBeUndefined();
  });
});

describe("exec tools", () => {
  it("lists exec_write only for connections that may write", () => {
    const deps = { available: [], call: vi.fn() };
    expect(execTools(deps, true).map((t) => t.name)).toEqual(["exec_read"]);
    expect(execTools(deps, false).map((t) => t.name)).toEqual(["exec_read", "exec_write"]);
  });

  it("searches by name and description", async () => {
    const { text } = await run("exec_read", "search list");
    expect(text).toContain("list_workflows (workflows, read-only)");
    expect(text).not.toContain("upsert_workflow");
  });

  it("returns a small schema whole and points to fields of a large one", async () => {
    expect((await run("exec_read", "info list_workflows")).text).toContain(
      '"limit":{"type":"integer"}',
    );
    const { text } = await run("exec_read", "info upsert_workflow");
    expect(text).toContain("The full input schema is");
    expect(text).toContain("Input schema (summarized):");
  });

  it("serves a field whole when it fits, and lists its definitions when it doesn't", async () => {
    const steps = await run("exec_read", "schema upsert_workflow workflow.steps");
    expect(JSON.parse(steps.text)).toEqual(fieldSchema(big.inputSchema, "workflow.steps"));

    const workflow = await run("exec_read", "schema upsert_workflow workflow");
    expect(workflow.text).toContain("are left out");
    expect(workflow.text).toContain("- Step (");
    expect(workflow.text).toContain('"schema upsert_workflow #Step"');

    const step = await run("exec_read", "schema upsert_workflow #Step");
    expect(JSON.parse(step.text).$defs).toHaveProperty("Channel");
    expect((await run("exec_read", "schema upsert_workflow #Nope")).result.isError).toBe(true);
  });

  it("calls tools, keeping exec_read to read-only ones", async () => {
    const refused = await run("exec_read", 'call upsert_workflow {"workflow_key": "a"}');
    expect(refused.result.isError).toBe(true);
    expect(refused.call).not.toHaveBeenCalled();

    const call = vi.fn().mockResolvedValue({ content: [{ type: "text", text: "ok" }] });
    await run("exec_write", 'call upsert_workflow {"workflow_key": "a"}', call);
    expect(call).toHaveBeenCalledWith(big, { workflow_key: "a" }, {});

    const bad = await run("exec_write", "call list_workflows {nope");
    expect(bad.text).toContain("aren't valid JSON");
  });

  it("explains its commands for anything else", async () => {
    const { result, text } = await run("exec_read", "dance");
    expect(result.isError).toBe(true);
    expect(text).toContain("search <words>");
  });
});
