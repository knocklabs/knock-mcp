import { describe, expect, it } from "vitest";

import { loosen, loosenDefs, pruneDefs, replaceRefUnions } from "./schema";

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

describe("replaceRefUnions", () => {
  it("replaces unions of matching refs anywhere, prunes their defs, and leaves other unions alone", () => {
    const input = {
      type: "object",
      properties: {
        request: { $ref: "#/$defs/Request" },
        other: { anyOf: [{ $ref: "#/$defs/TextField" }, { type: "null" }] },
      },
      $defs: {
        Request: {
          type: "object",
          properties: {
            fields: {
              type: "array",
              items: { anyOf: [{ $ref: "#/$defs/TextField" }, { $ref: "#/$defs/NumberField" }] },
            },
          },
        },
        TextField: { type: "object", properties: { key: { type: "string" } } },
        NumberField: { type: "object", properties: { key: { type: "string" } } },
      },
    };
    const out = replaceRefUnions(input, (name) => name.endsWith("Field"), {
      type: "object",
      description: "A field.",
    });
    const defs = out.$defs as Record<string, any>;

    expect(defs.Request.properties.fields.items).toEqual({
      type: "object",
      description: "A field.",
    });
    // A union with a non-matching branch stays, so TextField is still referenced.
    expect(Object.keys(defs).sort()).toEqual(["Request", "TextField"]);
    expect(
      (input.$defs.Request.properties.fields.items as { anyOf: unknown[] }).anyOf,
    ).toHaveLength(2);
  });
});
