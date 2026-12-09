import { describe, expect, it } from "vitest";

import { annotationsFor, buildTools, defaultExclusion, snakeCase } from "./build";
import type { OpenApiDoc } from "./schema";

describe("snakeCase", () => {
  it("turns operationIds into tool names", () => {
    expect(snakeCase("listWorkflows")).toBe("list_workflows");
    expect(snakeCase("msTeamsProviderAuthCheck")).toBe("ms_teams_provider_auth_check");
    expect(snakeCase("exchangeForApiKey")).toBe("exchange_for_api_key");
    expect(snakeCase("markMessageUnseen (2)")).toBe("mark_message_unseen_2");
  });
});

describe("annotationsFor", () => {
  const hints = (method: Parameters<typeof annotationsFor>[0], path: string, id: string) => {
    const { readOnlyHint, destructiveHint, idempotentHint } = annotationsFor(method, path, id);
    return [readOnlyHint, destructiveHint, idempotentHint];
  };

  it("applies the rules in order", () => {
    expect(hints("GET", "/v1/workflows", "listWorkflows")).toEqual([true, false, true]);
    expect(hints("PUT", "/v1/workflows/{key}/validate", "validateWorkflow")).toEqual([
      true,
      false,
      true,
    ]);
    expect(hints("POST", "/v1/templates/preview", "previewTemplate")).toEqual([true, false, true]);
    expect(
      hints("POST", "/v1/workflows/{k}/steps/{s}/preview_template", "previewWorkflowTemplate"),
    ).toEqual([true, false, true]);
    expect(hints("PUT", "/v1/commits/promote", "promoteAllCommits")).toEqual([false, true, false]);
    expect(hints("PUT", "/v1/broadcasts/{key}/send", "sendBroadcast")).toEqual([
      false,
      true,
      false,
    ]);
    expect(hints("POST", "/v1/users/bulk/delete", "bulkDeleteUsers")).toEqual([false, true, false]);
    expect(hints("DELETE", "/v1/users/{id}", "deleteUser")).toEqual([false, true, true]);
    expect(hints("PUT", "/v1/workflows/{key}", "upsertWorkflow")).toEqual([false, true, true]);
    expect(hints("POST", "/v1/webhooks", "createWebhook")).toEqual([false, false, false]);
    expect(hints("POST", "/v1/users/{id}/thing", "doSomething")).toEqual([false, true, false]);
  });

  it("marks every tool open-world", () => {
    expect(annotationsFor("GET", "/", "x").openWorldHint).toBe(true);
  });
});

describe("defaultExclusion", () => {
  it("leaves out aliases, deprecated operations, RPC endpoints and key exchange", () => {
    expect(defaultExclusion({ operationId: "triggerWorkflow (2)" }, "api")).toMatch(/Alias/);
    expect(defaultExclusion({ operationId: "x", deprecated: true }, "api")).toBe("Deprecated");
    expect(defaultExclusion({ operationId: "processCensusRpcRequest" }, "api")).toMatch(/RPC/);
    expect(defaultExclusion({ operationId: "claim", tags: ["Headless accounts"] }, "mapi")).toMatch(
      /Headless/,
    );
    expect(defaultExclusion({ operationId: "exchangeForApiKey" }, "mapi")).toMatch(/secret/);
    expect(defaultExclusion({ operationId: "listWorkflows" }, "mapi")).toBeUndefined();
  });
});

const spec = (paths: OpenApiDoc["paths"], schemas: Record<string, unknown> = {}): OpenApiDoc => ({
  openapi: "3.0.0",
  paths,
  components: { schemas: schemas as never },
});

describe("buildTools", () => {
  it("builds a schema from path, query and body, slimming OpenAPI-only keywords", () => {
    const [tool] = buildTools(
      spec(
        {
          "/v1/workflows/{workflow_key}": {
            put: {
              operationId: "upsertWorkflow",
              summary: "Upsert a workflow",
              description: "Updates a workflow. See [docs](/concepts/workflows).",
              tags: ["Workflows"],
              parameters: [
                { name: "workflow_key", in: "path", required: true, schema: { type: "string" } },
                {
                  name: "environment",
                  in: "query",
                  required: true,
                  schema: { type: "string", example: "development" },
                },
                { name: "annotate", in: "query", schema: { type: "boolean" } },
              ],
              requestBody: {
                required: true,
                content: { "application/json": { schema: { $ref: "#/components/schemas/Req" } } },
              },
            },
          },
        },
        {
          Req: {
            type: "object",
            title: "Req",
            required: ["workflow"],
            properties: {
              workflow: { $ref: "#/components/schemas/Workflow" },
              id: { type: "string", readOnly: true },
            },
          },
          Workflow: {
            type: "object",
            "x-struct": "Elixir.Thing",
            properties: {
              name: { type: "string", nullable: true },
              status: { type: "string", enum: ["a", "b"], nullable: true },
              step: { anyOf: [{ $ref: "#/components/schemas/Step" }, { nullable: true }] },
            },
          },
          Step: { type: "object", properties: { ref: { type: "string" } } },
          Unused: { type: "object" },
        },
      ),
      "mapi",
    );

    expect(tool.name).toBe("upsert_workflow");
    expect(tool.description).toBe(
      "Updates a workflow. See [docs](https://docs.knock.app/concepts/workflows).",
    );
    expect(tool.args).toEqual({
      path: ["workflow_key"],
      query: ["environment"],
      body: { mode: "flat", fields: ["workflow"] },
    });
    expect(tool.inputSchema).toEqual({
      type: "object",
      properties: {
        workflow_key: { type: "string" },
        environment: {
          type: "string",
          description:
            "The environment slug, such as development or production. When omitted, the account's default environment is used.",
        },
        workflow: { $ref: "#/$defs/Workflow" },
      },
      // An omitted environment falls back to the account default, so it's never required.
      required: ["workflow_key", "workflow"],
      $defs: {
        Step: { type: "object", properties: { ref: { type: "string" } } },
        Workflow: {
          type: "object",
          properties: {
            name: { type: ["string", "null"] },
            status: { type: ["string", "null"], enum: ["a", "b", null] },
            step: { anyOf: [{ $ref: "#/$defs/Step" }, { type: "null" }] },
          },
        },
      },
    });
    expect(tool.annotations.destructiveHint).toBe(true);
  });

  it("nests a body whose fields collide with parameters, or that takes any field", () => {
    const tools = buildTools(
      spec({
        "/v1/users/{user_id}": {
          put: {
            operationId: "identifyUser",
            tags: ["Users"],
            parameters: [
              { name: "user_id", in: "path", required: true, schema: { type: "string" } },
            ],
            requestBody: {
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    additionalProperties: true,
                    properties: { name: { type: "string" } },
                  },
                },
              },
            },
          },
        },
        "/v1/things/{id}": {
          put: {
            operationId: "setThing",
            tags: ["Things"],
            parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: { type: "object", properties: { id: { type: "string" } } },
                },
              },
            },
          },
        },
      }),
      "api",
    );
    const identify = tools.find((t) => t.name === "identify_user")!;
    expect(identify.args.body).toEqual({ mode: "nested" });
    const setThing = tools.find((t) => t.name === "set_thing")!;
    expect(setThing.args.body).toEqual({ mode: "nested" });
    expect(setThing.inputSchema.required).toEqual(["id", "body"]);
    // Public API tools pick their environment's key with an extra argument.
    expect(Object.keys(setThing.inputSchema.properties as object)).toEqual([
      "id",
      "body",
      "environment",
    ]);
  });

  it("repairs path parameters the operation omits, and flattens top-level unions", () => {
    const [tool] = buildTools(
      spec({
        "/v1/users/{user_id}/guides/{message_id}/seen": {
          put: {
            operationId: "markSeen",
            tags: ["Guides"],
            parameters: [],
            requestBody: {
              content: {
                "application/json": {
                  schema: {
                    oneOf: [
                      { type: "object", properties: { a: { type: "string" } } },
                      { type: "object", properties: { b: { type: "integer" } } },
                    ],
                  },
                },
              },
            },
          },
        },
      }),
      "api",
    );
    expect(tool.args).toEqual({
      path: ["user_id", "message_id"],
      query: [],
      body: { mode: "flat", fields: ["a", "b"] },
    });
    expect(tool.inputSchema.required).toEqual(["user_id", "message_id"]);
  });

  it("refuses duplicate names, long names and unknown methods", () => {
    const op = (operationId: string) => ({ operationId, tags: ["X"], parameters: [] });
    expect(() =>
      buildTools(spec({ "/a": { get: op("listA") }, "/b": { get: op("list_a") } }), "mapi"),
    ).toThrow(/Duplicate tool name list_a/);
    expect(() =>
      buildTools(spec({ "/a": { get: op(`get${"Long".repeat(20)}`) } }), "mapi"),
    ).toThrow(/over 55/);
    expect(() => buildTools(spec({ "/a": { trace: op("traceA") } }), "mapi")).toThrow(
      /Unknown HTTP method/,
    );
  });
});
