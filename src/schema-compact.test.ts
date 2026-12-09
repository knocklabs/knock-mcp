import { describe, expect, it } from "vitest";

import { COMPACT_FIELD_CHARS, COMPACT_SCHEMA_CHARS, compactSchema } from "./schema-compact";

const padding = (n: number) => "x".repeat(n);

const schema = {
  type: "object",
  required: ["key", "workflow"],
  properties: {
    key: { type: "string", description: "The key." },
    workflow: {
      $ref: "#/$defs/Workflow",
      description: "The workflow.",
    },
    recipients: {
      type: "array",
      description: "Who to notify.",
      items: { anyOf: [{ type: "string" }, { $ref: "#/$defs/Recipient" }] },
    },
  },
  $defs: {
    Workflow: {
      type: "object",
      required: ["name"],
      properties: {
        name: { type: "string" },
        steps: { type: "array", items: { $ref: "#/$defs/Step" }, description: "The steps." },
      },
    },
    Step: { type: "object", description: padding(COMPACT_SCHEMA_CHARS) },
    Recipient: { type: "object", description: padding(COMPACT_FIELD_CHARS) },
  },
};

describe("compactSchema", () => {
  it("leaves small schemas alone", () => {
    const small = { type: "object", properties: { key: { type: "string" } } };
    expect(compactSchema("t", small)).toEqual({ schema: small, summarized: [] });
  });

  it("summarizes large fields, keeping small ones and opening large objects a level", () => {
    const { schema: compact, summarized } = compactSchema("upsert", schema);
    expect(summarized).toEqual(["workflow.steps", "recipients"]);
    expect(compact.$defs).toBeUndefined();
    expect(compact.required).toEqual(["key", "workflow"]);
    const properties = compact.properties as Record<string, Record<string, unknown>>;
    expect(properties.key).toEqual(schema.properties.key);
    expect(properties.workflow).toMatchObject({
      type: "object",
      required: ["name"],
      description: "The workflow.",
      properties: {
        name: { type: "string" },
        steps: { type: "array", items: { type: "object" } },
      },
    });
    const steps = (properties.workflow.properties as Record<string, { description: string }>).steps;
    expect(steps.description).toBe(
      'The steps. Full schema: call get_tool_schema with {"tool": "upsert", "field": "workflow.steps"} before building this value.',
    );
    expect(properties.recipients).toMatchObject({
      type: "array",
      items: { type: ["string", "object"] },
    });
  });
});
