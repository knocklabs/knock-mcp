import { describe, expect, it } from "vitest";

import { omit, pruneDefs } from "./helpers";

const schema = {
  type: "object",
  properties: {
    key: { type: "string" },
    workflow: { $ref: "#/$defs/Workflow" },
    note: { type: "string" },
  },
  required: ["key"],
  $defs: {
    Workflow: {
      type: "object",
      properties: { steps: { type: "array", items: { $ref: "#/$defs/Step" } } },
    },
    Step: { type: "object", properties: { channel: { $ref: "#/$defs/Channel" } } },
    Channel: { type: "object" },
  },
};

describe("omit", () => {
  it("drops optional properties and the defs only they reached", () => {
    expect(omit(schema, "workflow")).toEqual({
      type: "object",
      properties: { key: { type: "string" }, note: { type: "string" } },
      required: ["key"],
    });
  });

  it("refuses required or missing properties", () => {
    expect(() => omit(schema, "key")).toThrow(/required/);
    expect(() => omit(schema, "nope")).toThrow(/no property/);
  });
});

describe("pruneDefs", () => {
  it("keeps defs reached through other defs and drops the rest", () => {
    const pruned = pruneDefs({ ...schema, $defs: { ...schema.$defs, Unused: {} } });
    expect(Object.keys(pruned.$defs as object).sort()).toEqual(["Channel", "Step", "Workflow"]);
  });
});
