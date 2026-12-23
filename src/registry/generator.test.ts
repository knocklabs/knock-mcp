import { describe, expect, it } from "vitest";

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  type ApiConfig,
  type JsonObject,
  applyOverrides,
  buildSkills,
  buildTool,
  deriveAnnotations,
  loadSpec,
  shareDefs,
  SpecReader,
  summarizeTool,
  type SpecTool,
  toSnakeCase,
} from "../../scripts/generate-tools";
import type { Overrides, SchemaTrim } from "../overrides/types";
import { fullInputSchema } from "./index";
import { INPUT_SCHEMA_CHAR_LIMIT } from "./rules";
import { SUMMARIZE_SCHEMA_CHARS } from "./summarize";
import type { GeneratedTool, SharedDefs } from "./types";

describe("toSnakeCase", () => {
  it.each([
    ["listWorkflows", "list_workflows"],
    ["getWhoami", "get_whoami"],
    ["msTeamsProviderRevokeAccess", "ms_teams_provider_revoke_access"],
    ["getAPIKey", "get_api_key"],
    ["bulkDeleteUsers", "bulk_delete_users"],
  ])("%s → %s", (operationId, expected) => {
    expect(toSnakeCase(operationId)).toBe(expected);
  });
});

describe("deriveAnnotations", () => {
  const hints = (method: string, path: string, name: string) => {
    const { readOnlyHint, destructiveHint, idempotentHint } = deriveAnnotations(method, path, name);
    return { readOnlyHint, destructiveHint, idempotentHint };
  };

  it("treats GET, validate and preview as read-only", () => {
    expect(hints("GET", "/v1/workflows", "list_workflows")).toEqual({
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
    });
    expect(hints("PUT", "/v1/workflows/{key}/validate", "validate_workflow").readOnlyHint).toBe(
      true,
    );
    expect(hints("POST", "/v1/templates/preview", "preview_template").readOnlyHint).toBe(true);
  });

  it("treats action verbs as destructive and not idempotent, whatever the method", () => {
    for (const name of [
      "run_workflow",
      "send_broadcast",
      "promote_all_commits",
      "trigger_workflow",
      "bulk_delete_users",
    ]) {
      expect(hints("PUT", "/v1/x", name)).toEqual({
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
      });
    }
  });

  it("treats DELETE and PUT as destructive but idempotent", () => {
    expect(hints("DELETE", "/v1/workflows/{key}", "archive_workflow")).toEqual({
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
    });
    expect(hints("PUT", "/v1/workflows/{key}", "upsert_workflow").idempotentHint).toBe(true);
  });

  it("treats POST create and add as non-destructive, and any other write as destructive", () => {
    expect(hints("POST", "/v1/webhooks", "create_webhook")).toEqual({
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
    });
    expect(hints("POST", "/v1/goals/{key}/clone", "clone_goal").destructiveHint).toBe(true);
  });

  it("always sets openWorldHint", () => {
    expect(deriveAnnotations("GET", "/v1/x", "get_x").openWorldHint).toBe(true);
  });
});

describe("buildTool", () => {
  const api: ApiConfig = {
    id: "api",
    specUrl: "https://api.knock.test/v1/openapi",
    specEnvVar: "KNOCK_API_OPENAPI_URL",
    exclude: {},
    hiddenQueryParams: [],
    environmentArgument: false,
    overrides: {},
  };

  it("turns a header parameter into a snake_case argument sent as that header", () => {
    const operation: JsonObject = {
      operationId: "triggerWorkflow",
      parameters: [
        { in: "path", name: "key", required: true, schema: { type: "string" } },
        {
          in: "header",
          name: "Idempotency-Key",
          required: false,
          description: "A unique key for this request.",
          schema: { type: "string" },
        },
      ],
    };
    const tool = buildTool(
      api,
      new SpecReader({}),
      "/v1/workflows/{key}/trigger",
      "post",
      {},
      operation,
    );
    expect(tool.args.headers).toEqual({ idempotency_key: "Idempotency-Key" });
    expect(tool.inputSchema.properties).toMatchObject({
      idempotency_key: { type: "string", description: "A unique key for this request." },
    });
    expect(tool.inputSchema.required).toEqual(["key"]);
  });
});

describe("applyOverrides", () => {
  const base: SpecTool = {
    name: "list_things",
    api: "mapi",
    operationId: "listThings",
    method: "GET",
    path: "/v1/things",
    title: "List things",
    description: "Lists things.",
    tag: "Workflows",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: { type: "object", properties: {} },
    args: { path: [], query: [], body: [], bodyMode: "none", environment: false },
  };
  const write: SpecTool = {
    ...base,
    name: "delete_thing",
    operationId: "deleteThing",
    method: "DELETE",
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true,
    },
  };
  const mapi = (overrides: Overrides, trimAll?: SchemaTrim) => ({
    id: "mapi" as const,
    overrides,
    trimAll,
  });

  it("leaves out write tools until an override reviews them, and excluded tools", () => {
    const unreviewed = applyOverrides(mapi({}), [base, write]);
    expect(unreviewed.tools.map((t) => t.name)).toEqual(["list_things"]);
    expect(unreviewed.excluded[0]).toMatchObject({
      operationId: "deleteThing",
      reason: /reviewed override/,
    });

    const reviewed = applyOverrides(mapi({ delete_thing: { annotations: {} } }), [base, write]);
    expect(reviewed.tools.map((t) => t.name)).toEqual(["delete_thing", "list_things"]);

    const excluded = applyOverrides(mapi({ list_things: { exclude: true } }), [base]);
    expect(excluded.tools).toEqual([]);
    expect(excluded.excluded[0].reason).toBe("Excluded by override");
  });

  it("applies renames, descriptions, toolsets, the API-wide trim, then the tool's trim", () => {
    const { tools } = applyOverrides(
      mapi(
        {
          list_things: {
            name: "list_widgets",
            description: "Lists widgets.",
            toolset: "version_control",
            inputSchema: (schema) => ({ ...schema, title: "trimmed" }),
          },
        },
        (schema) => ({ ...schema, properties: { a: { type: "string" } } }),
      ),
      [base],
    );
    expect(tools[0]).toMatchObject({
      name: "list_widgets",
      specName: "list_things",
      description: "Lists widgets.",
      toolset: "version_control",
      inputSchema: { properties: { a: { type: "string" } }, title: "trimmed" },
      trimmed: true,
      execOnly: false,
    });
    expect(applyOverrides(mapi({}), [base]).tools[0]).toMatchObject({
      toolset: "workflows",
      trimmed: false,
    });
  });

  it("fails on an override for a tool the spec no longer generates", () => {
    expect(() => applyOverrides(mapi({ gone: {} }), [base])).toThrow(/no longer generates/);
  });

  it("fails on duplicate, reserved and over-long names", () => {
    const owners = new Map<string, string>();
    applyOverrides(mapi({}), [base], owners);
    expect(() =>
      applyOverrides({ id: "api", overrides: {} }, [{ ...base, api: "api", tag: "Users" }], owners),
    ).toThrow(/used by both/);
    expect(() => applyOverrides(mapi({}), [{ ...base, name: "learn" }])).toThrow(/hand-written/);
    expect(() => applyOverrides(mapi({ list_things: { name: "x".repeat(56) } }), [base])).toThrow(
      /over 55/,
    );
  });

  it("marks tools at or over the schema limit as exec-only", () => {
    const big = {
      type: "object",
      properties: { a: { type: "string", description: "x".repeat(INPUT_SCHEMA_CHAR_LIMIT) } },
    };
    expect(applyOverrides(mapi({}), [{ ...base, inputSchema: big }]).tools[0].execOnly).toBe(true);
  });

  it("splits a tool that needs confirmation into a read-only prepare tool and the tool itself", () => {
    const withArg = {
      ...write,
      inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
    };
    const { tools } = applyOverrides(
      mapi({ delete_thing: { annotations: {}, confirm: { summary: async () => "Deletes it." } } }),
      [withArg],
    );
    const [target, prepare] = tools;

    expect(target).toMatchObject({ name: "delete_thing", confirm: true });
    expect(target.inputSchema.required).toEqual(["id", "confirmation_token"]);
    expect(target.description).toContain("call delete_thing_prepare first");

    expect(prepare).toMatchObject({
      name: "delete_thing_prepare",
      prepares: "delete_thing",
      annotations: { readOnlyHint: true, destructiveHint: false },
      inputSchema: withArg.inputSchema,
    });
    expect(prepare.confirm).toBeUndefined();

    expect(() =>
      applyOverrides(
        mapi({
          delete_thing: { annotations: {}, confirm: { summary: async () => "Deletes it." } },
        }),
        [withArg, { ...base, name: "delete_thing_prepare", operationId: "other" }],
      ),
    ).toThrow(/used by both/);
  });
});

describe("buildSkills", () => {
  const spec = new SpecReader({
    components: {
      schemas: {
        Step: {
          anyOf: [
            { $ref: "#/components/schemas/DelayStep" },
            { $ref: "#/components/schemas/BranchStep" },
          ],
        },
        DelayStep: {
          type: "object",
          description: "A delay step. More detail.",
          properties: { duration: { type: "string" } },
        },
        BranchStep: {
          type: "object",
          description: "A branch step.",
          properties: { steps: { type: "array", items: { $ref: "#/components/schemas/Step" } } },
        },
        Thing: {
          type: "object",
          example: { a: 1 },
          properties: { kind: { type: "string", nullable: true } },
        },
      },
    },
  });
  const readers = { mapi: spec, api: spec };

  function skillsDir(files: Record<string, string>): string {
    const dir = mkdtempSync(join(tmpdir(), "skills-"));
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(join(dir, path, ".."), { recursive: true });
      writeFileSync(join(dir, path), text);
    }
    return dir;
  }

  it("expands schema and schema-files directives from the spec, with stubs", () => {
    const dir = skillsDir({
      "steps/SKILL.md":
        "---\nname: steps\ndescription: Step shapes.\n---\n\n<!-- schema-files: mapi Step | stub Step=steps -->\n",
      "things/SKILL.md":
        "---\nname: things\ndescription: Things.\n---\n\n<!-- schema: api Thing -->\n",
      "things/references/notes.md": "Extra notes.",
    });
    const [steps, things] = buildSkills(readers, dir);

    expect(steps.content).toContain(
      "- [`DelayStep.json`](references/DelayStep.json): A delay step.",
    );
    expect(Object.keys(steps.files)).toEqual([
      "references/DelayStep.json",
      "references/BranchStep.json",
    ]);
    const branch = JSON.parse(steps.files["references/BranchStep.json"]);
    expect(branch.$defs.Step.description).toBe('Described by the learn topic "steps".');

    expect(things.content).toContain(
      '```json\n{"type":"object","properties":{"kind":{"type":["string","null"]}}}\n```',
    );
    expect(things.files).toEqual({ "references/notes.md": "Extra notes." });
  });

  it("rejects folders inside references/", () => {
    expect(() =>
      buildSkills(
        readers,
        skillsDir({
          "a/SKILL.md": "---\nname: a\ndescription: x\n---\n",
          "a/references/examples/one.md": "Nested.",
        }),
      ),
    ).toThrow(/references\/examples: references\/ holds files only/);
  });

  it("only accepts SKILL.md and a references/ directory in a skill", () => {
    expect(() =>
      buildSkills(
        readers,
        skillsDir({
          "a/SKILL.md": "---\nname: a\ndescription: x\n---\n",
          "a/notes.md": "Loose file.",
        }),
      ),
    ).toThrow(/skills\/a\/notes.md: .*move it to skills\/a\/references\//);
  });

  it("rejects bad frontmatter and stubs that point at unknown topics", () => {
    expect(() =>
      buildSkills(readers, skillsDir({ "a/SKILL.md": "---\nname: b\ndescription: x\n---\n" })),
    ).toThrow(/frontmatter name/);
    expect(() =>
      buildSkills(
        readers,
        skillsDir({
          "a/SKILL.md":
            "---\nname: a\ndescription: x\n---\n<!-- schema: api Thing | stub Thing=nope -->",
        }),
      ),
    ).toThrow(/unknown learn topic "nope"/);
    expect(() =>
      buildSkills(
        readers,
        skillsDir({
          "a/SKILL.md":
            "---\nname: a\ndescription: x\n---\n<!-- schema: api Step | stub DelayStep=a/references/missing.md -->",
        }),
      ),
    ).toThrow(/"a\/references\/missing.md", which that topic doesn't have/);
  });

  it("expands directives in supporting .md files, and stubs can point at a file", () => {
    const dir = skillsDir({
      "steps/SKILL.md":
        "---\nname: steps\ndescription: Steps.\n---\n<!-- schema-files: mapi Step | stub Step=steps DelayStep=steps/references/delay.md -->\n",
      "steps/references/delay.md": "# Delay\n\n<!-- schema: mapi DelayStep -->\n",
    });
    const [steps] = buildSkills(readers, dir);

    expect(steps.files["references/delay.md"]).toContain('"duration":{"type":"string"}');
    expect(steps.files["references/delay.md"]).not.toContain("<!--");
    const branch = JSON.parse(steps.files["references/BranchStep.json"]);
    expect(branch.$defs.Step.description).toBe('Described by the learn topic "steps".');
    const delay = JSON.parse(steps.files["references/DelayStep.json"]);
    expect(delay.description).toBe("A delay step. More detail.");
  });
});

describe("summarizeTool and shareDefs", () => {
  const filler = "x".repeat(200);
  const bigDef = (label: string) => ({
    type: "object",
    description: `A ${label}. ${filler}`,
    properties: Object.fromEntries(
      Array.from({ length: 20 }, (_, i) => [`field_${i}`, { type: "string", description: filler }]),
    ),
  });
  const tool = (name: string, defs: Record<string, unknown>): GeneratedTool => ({
    name,
    specName: name,
    api: "mapi",
    operationId: name,
    method: "PUT",
    path: `/v1/${name}`,
    title: name,
    description: name,
    toolset: "workflows",
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      required: ["key"],
      properties: {
        key: { type: "string", description: "The key." },
        steps: {
          type: "array",
          description: 'The steps. Call learn with topic "workflows" for each type.',
          items: { $ref: "#/$defs/Step" },
        },
        trigger: { $ref: "#/$defs/Trigger" },
      },
      $defs: defs,
    },
    args: {
      path: [],
      query: [],
      body: ["key", "steps", "trigger"],
      bodyMode: "flat",
      environment: false,
    },
    trimmed: false,
    execOnly: false,
  });

  it("leaves small schemas alone", () => {
    const small = tool("small", {});
    small.inputSchema = { type: "object", properties: { key: { type: "string" } } };
    expect(summarizeTool(small)).toBe(small);
  });

  it("replaces large fields with typed placeholders that name get_tool_schema and the learn topic", () => {
    const big = tool("upsert_big", { Step: bigDef("step"), Trigger: bigDef("trigger") });
    expect(JSON.stringify(big.inputSchema).length).toBeGreaterThan(SUMMARIZE_SCHEMA_CHARS);
    const summarized = summarizeTool(big);
    // An object field is opened up a level instead, when its own fields are small.
    expect(summarized.summarizedFields).toEqual(["steps"]);
    expect(summarized.fullInputSchema).toEqual(big.inputSchema);
    const properties = summarized.inputSchema.properties as Record<string, Record<string, unknown>>;
    expect(properties.key).toEqual({ type: "string", description: "The key." });
    expect(properties.steps).toMatchObject({ type: "array", items: { type: "object" } });
    expect(properties.steps.description).toContain(
      'call get_tool_schema with {"tool": "upsert_big", "field": "steps"}',
    );
    expect(properties.steps.description).toContain('learn with topic "workflows"');
    expect(Object.keys(properties.trigger.properties as object)).toHaveLength(20);
    expect(summarized.inputSchema.$defs).toBeUndefined();
    expect(summarized.inputSchema.required).toEqual(["key"]);
  });

  it("shares the definitions of summarized tools, and keeps disagreeing ones inline", () => {
    const defs: SharedDefs = { mapi: {}, api: {} };
    const first = summarizeTool(
      tool("first", { Step: bigDef("step"), Trigger: bigDef("trigger") }),
    );
    const same = summarizeTool(tool("same", { Step: bigDef("step"), Trigger: bigDef("trigger") }));
    const other = summarizeTool(
      tool("other", { Step: bigDef("other step"), Trigger: bigDef("trigger") }),
    );
    const [a, b, c] = shareDefs([first, same, other], "mapi", defs);

    expect(Object.keys(defs.mapi).sort()).toEqual(["Step", "Trigger"]);
    expect(a.definitions).toEqual(["Step", "Trigger"]);
    expect(a.fullInputSchema?.$defs).toBeUndefined();
    expect(b.definitions).toEqual(["Step", "Trigger"]);
    expect(c.definitions).toBeUndefined();
    expect((c.fullInputSchema?.$defs as Record<string, unknown>).Step).toEqual(
      bigDef("other step"),
    );

    // The registry puts shared definitions back.
    expect(fullInputSchema(a, defs)).toEqual(first.fullInputSchema);
    expect(fullInputSchema(c, defs)).toEqual(other.fullInputSchema);
  });
});

describe("loadSpec", () => {
  it("reads JSON or YAML from a local path, and hashes the parsed spec", async () => {
    const dir = mkdtempSync(join(tmpdir(), "spec-"));
    writeFileSync(join(dir, "spec.json"), JSON.stringify({ openapi: "3.1.0", paths: {} }));
    writeFileSync(join(dir, "spec.yml"), "openapi: 3.1.0\npaths: {}\n");
    const load = (file: string) => {
      process.env.TEST_SPEC_URL = join(dir, file);
      return loadSpec({ specUrl: "https://example.invalid/openapi", specEnvVar: "TEST_SPEC_URL" });
    };
    try {
      const json = await load("spec.json");
      const yaml = await load("spec.yml");
      expect(json.reader.spec).toEqual({ openapi: "3.1.0", paths: {} });
      expect(json.lock.source).toBe(join(dir, "spec.json"));
      expect(yaml.lock.sha256).toBe(json.lock.sha256);
    } finally {
      delete process.env.TEST_SPEC_URL;
    }
  });
});
