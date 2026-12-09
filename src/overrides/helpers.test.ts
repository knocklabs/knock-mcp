import { describe, expect, it } from "vitest";

import { loosen, omit, pruneDefs } from "./helpers";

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

describe("loosen", () => {
  it("replaces a subschema with a described plain object and prunes defs", () => {
    const loosened = loosen(schema, "/$defs/Workflow/properties/steps/items", "See the docs.");
    expect(loosened.$defs).toEqual({
      Workflow: {
        type: "object",
        properties: {
          steps: {
            type: "array",
            items: { type: "object", additionalProperties: true, description: "See the docs." },
          },
        },
      },
    });
    // The original is untouched.
    expect(Object.keys(schema.$defs)).toEqual(["Workflow", "Step", "Channel"]);
  });

  it("throws when the pointer doesn't exist, so spec drift shows up", () => {
    expect(() => loosen(schema, "/$defs/Nope/properties/x", "")).toThrow(/not found/);
  });
});

describe("pruneDefs", () => {
  it("keeps defs reached through other defs and drops the rest", () => {
    const pruned = pruneDefs({ ...schema, $defs: { ...schema.$defs, Unused: {} } });
    expect(Object.keys(pruned.$defs as object).sort()).toEqual(["Channel", "Step", "Workflow"]);
  });
});
