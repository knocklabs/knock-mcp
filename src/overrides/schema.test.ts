import { describe, expect, it } from "vitest";

import { loosen, loosenDefs, omit, pruneDefs } from "./schema";

const schema = {
  type: "object",
  properties: {
    workflow: { $ref: "#/$defs/WorkflowRequest" },
    annotate: { type: "boolean" },
    key: { type: "string" },
  },
  required: ["key"],
  $defs: {
    WorkflowRequest: {
      type: "object",
      properties: { steps: { type: "array", items: { $ref: "#/$defs/WorkflowStep" } } },
    },
    WorkflowStep: { anyOf: [{ $ref: "#/$defs/DelayStep" }] },
    DelayStep: { type: "object", properties: { duration: { type: "string" } } },
    Unused: { type: "string" },
  },
};

describe("schema helpers", () => {
  it("prunes defs nothing references", () => {
    expect(Object.keys(pruneDefs(schema).$defs as object)).toEqual([
      "WorkflowRequest",
      "WorkflowStep",
      "DelayStep",
    ]);
  });

  it("omits optional properties and refuses required ones", () => {
    const out = omit(schema, "annotate", "workflow");
    expect(Object.keys(out.properties as object)).toEqual(["key"]);
    expect(out.$defs).toBeUndefined();
    expect(() => omit(schema, "key")).toThrow(/required/);
    expect(() => omit(schema, "missing")).toThrow(/no property/);
  });

  it("loosens named defs and drops what they referenced", () => {
    const out = loosenDefs(schema, { WorkflowStep: "A step." });
    expect((out.$defs as Record<string, unknown>).WorkflowStep).toEqual({
      type: "object",
      additionalProperties: true,
      description: "A step.",
    });
    expect(Object.keys(out.$defs as object)).toEqual(["WorkflowRequest", "WorkflowStep"]);
    expect(() => loosenDefs(schema, { Missing: "x" })).toThrow(/no \$defs entry/);
  });

  it("loosens a subschema at a pointer that runs through refs, without touching the input", () => {
    const out = loosen(schema, "/properties/workflow/properties/steps/items", "A step.");
    const request = (out.$defs as Record<string, any>).WorkflowRequest;
    expect(request.properties.steps.items.description).toBe("A step.");
    expect(Object.keys(out.$defs as object)).toEqual(["WorkflowRequest"]);
    expect((schema.$defs.WorkflowRequest.properties.steps.items as { $ref?: string }).$ref).toBe(
      "#/$defs/WorkflowStep",
    );
    expect(() => loosen(schema, "/properties/nope/items", "x")).toThrow(/nothing at/);
  });
});
