import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildKnockServer } from "./build-server";
import { DEFAULT_SESSION_TOKEN_BUDGET } from "./overrides/toolsets";
import { getRegistry } from "./registry";
import type { Props } from "./types";

const env = {
  KNOCK_CONTROL_URL: "https://control.knock.test",
  KNOCK_API_URL: "https://api.knock.test",
} as unknown as Env;

const serviceTokenProps = (extra: Partial<Props> = {}): Props => ({
  authKind: "service_token",
  serviceToken: "knock_st_test",
  clientId: "knock-mcp-service-token",
  ...extra,
});

async function connect(props: Props) {
  const { server, session } = buildKnockServer({ env, props });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "test", version: "1.0.0" });
  await server.connect(serverTransport);
  await client.connect(clientTransport);
  return { client, session, instructions: client.getInstructions() ?? "" };
}

const text = (result: unknown) => ((result as CallToolResult).content[0] as { text: string }).text;

type FetchCall = { url: string; method: string; headers: Record<string, string>; body?: string };

let calls: FetchCall[];
let respond: (call: FetchCall) => Response;

beforeEach(() => {
  calls = [];
  respond = () => Response.json({ ok: true });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string, init: RequestInit = {}) => {
      const call: FetchCall = {
        url: String(input),
        method: init.method ?? "GET",
        headers: Object.fromEntries(new Headers(init.headers).entries()),
        body: typeof init.body === "string" ? init.body : undefined,
      };
      calls.push(call);
      return respond(call);
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("tools mode", () => {
  it("keeps a default session's tool list inside the token budget, writes included", async () => {
    const { client } = await connect(serviceTokenProps());
    const { tools } = await client.listTools();
    expect(Math.round(JSON.stringify(tools).length / 4)).toBeLessThan(DEFAULT_SESSION_TOKEN_BUDGET);
  });

  it("lists the default toolsets with their real JSON schemas and hints", async () => {
    const { client, instructions } = await connect(serviceTokenProps());
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name);

    expect(names).toEqual(
      expect.arrayContaining([
        "list_workflows",
        "upsert_workflow",
        "list_commits",
        "search_documentation",
        "start_agent_session",
      ]),
    );
    expect(names).not.toContain("list_users");
    expect(names).not.toContain("exec_read");

    const listWorkflows = tools.find((t) => t.name === "list_workflows");
    expect(listWorkflows?.inputSchema).toMatchObject({
      type: "object",
      properties: { environment: { type: "string" }, limit: { type: "integer" } },
    });
    expect(listWorkflows?.annotations).toMatchObject({
      readOnlyHint: true,
      title: "List workflows",
    });

    const upsert = tools.find((t) => t.name === "upsert_workflow");
    expect(upsert?.annotations).toMatchObject({ readOnlyHint: false, destructiveHint: true });
    expect(upsert?.inputSchema.required).toEqual(["workflow_key"]);
    expect(upsert?.inputSchema.properties).toHaveProperty("workflow");

    expect(instructions).toContain("tools mode");
    expect(instructions).toContain("Toolsets: workflows, version_control, docs, agent");
  });

  it("calls the Management API with the session's token and client ID", async () => {
    respond = () => Response.json({ entries: [{ key: "welcome" }] });
    const { client } = await connect(serviceTokenProps());

    const result = await client.callTool({
      name: "list_workflows",
      arguments: { environment: "production", limit: 5 },
    });

    expect(text(result)).toContain("welcome");
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(
      "https://control.knock.test/v1/workflows?environment=production&limit=5",
    );
    expect(calls[0].headers).toMatchObject({
      authorization: "Bearer knock_st_test",
      "x-knock-client-id": "knock-mcp-service-token",
    });
    expect(calls[0].headers["user-agent"]).toMatch(/^Knock\/v1 MCPServer\//);
  });

  it("sends path params encoded and body fields flattened", async () => {
    const { client } = await connect(serviceTokenProps());

    await client.callTool({
      name: "upsert_workflow",
      arguments: { workflow_key: "a/b", workflow: { name: "Welcome", steps: [] }, commit: true },
    });

    expect(calls[0].method).toBe("PUT");
    expect(calls[0].url).toBe("https://control.knock.test/v1/workflows/a%2Fb?commit=true");
    expect(JSON.parse(calls[0].body ?? "")).toEqual({ workflow: { name: "Welcome", steps: [] } });
    expect(calls[0].headers["content-type"]).toBe("application/json");
  });

  it("rejects bad arguments before calling the API", async () => {
    const { client } = await connect(serviceTokenProps());

    const result = (await client.callTool({
      name: "list_workflows",
      arguments: { limit: "five", nope: 1 },
    })) as CallToolResult;

    expect(result.isError).toBe(true);
    expect(text(result)).toContain("Invalid arguments for list_workflows");
    expect(calls).toHaveLength(0);
  });

  it("returns API errors as tool errors", async () => {
    respond = () => Response.json({ message: "Workflow not found" }, { status: 404 });
    const { client } = await connect(serviceTokenProps());

    const result = (await client.callTool({
      name: "get_workflow",
      arguments: { workflow_key: "missing" },
    })) as CallToolResult;

    expect(result.isError).toBe(true);
    expect(text(result)).toContain("failed with 404");
    expect(text(result)).toContain("Workflow not found");
  });

  it("exchanges for an environment's secret key before calling the public API", async () => {
    respond = (call) =>
      call.url.includes("/v1/api_keys/exchange")
        ? Response.json({ api_key: "sk_test_123" })
        : Response.json({ id: "user-1" });
    const { client } = await connect(
      serviceTokenProps({ mcpConfig: { toolsets: ["recipients"] } }),
    );

    await client.callTool({
      name: "get_user",
      arguments: { user_id: "user-1", environment: "production" },
    });
    await client.callTool({
      name: "get_user",
      arguments: { user_id: "user-2", environment: "production" },
    });

    expect(calls.map((c) => `${c.method} ${c.url}`)).toEqual([
      "POST https://control.knock.test/v1/api_keys/exchange?type=secret&environment=production",
      "GET https://api.knock.test/v1/users/user-1",
      "GET https://api.knock.test/v1/users/user-2",
    ]);
    expect(calls[0].headers.authorization).toBe("Bearer knock_st_test");
    expect(calls[1].headers.authorization).toBe("Bearer sk_test_123");
    expect(calls[1].headers["x-knock-client-id"]).toBeUndefined();
  });

  it("re-exchanges once when the public API rejects a cached key", async () => {
    let userCalls = 0;
    let keys = 0;
    respond = (call) => {
      if (call.url.includes("/exchange")) return Response.json({ api_key: `sk_${++keys}` });
      return ++userCalls === 1
        ? new Response("unauthorized", { status: 401 })
        : Response.json({ id: "user-1" });
    };
    const { client } = await connect(
      serviceTokenProps({ mcpConfig: { toolsets: ["recipients"] } }),
    );

    const result = (await client.callTool({
      name: "get_user",
      arguments: { user_id: "user-1" },
    })) as CallToolResult;

    expect(result.isError).toBeUndefined();
    expect(calls.filter((c) => c.url.includes("/exchange"))).toHaveLength(2);
    expect(calls.at(-1)?.headers.authorization).toBe("Bearer sk_2");
  });

  it("returns a tool error when the key exchange gives back no key", async () => {
    respond = (call) =>
      call.url.includes("/exchange") ? Response.json({}) : Response.json({ id: "user-1" });
    const { client } = await connect(
      serviceTokenProps({ mcpConfig: { toolsets: ["recipients"] } }),
    );

    const result = (await client.callTool({
      name: "get_user",
      arguments: { user_id: "user-1" },
    })) as CallToolResult;

    expect(result.isError).toBe(true);
    expect(text(result)).toContain("Could not get an API key for the default environment");
    expect(calls.filter((c) => c.url.startsWith("https://api.knock.test"))).toHaveLength(0);
  });

  it("accepts a nullable oneOf field such as trigger_workflow's actor", async () => {
    respond = (call) =>
      call.url.includes("/exchange")
        ? Response.json({ api_key: "sk" })
        : Response.json({ workflow_run_id: "run-1" });
    const { client } = await connect(
      serviceTokenProps({ mcpConfig: { toolsets: [], tools: ["trigger_workflow"] } }),
    );

    for (const actor of ["user-1", { id: "project-1", collection: "projects" }, null]) {
      const result = (await client.callTool({
        name: "trigger_workflow",
        arguments: { key: "welcome", recipients: ["user-2"], actor },
      })) as CallToolResult;
      expect(result.isError, `${JSON.stringify(actor)}: ${text(result)}`).toBeUndefined();
    }
    expect(JSON.parse(calls.at(-1)?.body ?? "{}")).toMatchObject({ actor: null });
  });

  it("accepts inline recipients and tenants through the compact schemas", async () => {
    respond = (call) =>
      call.url.includes("/exchange")
        ? Response.json({ api_key: "sk" })
        : Response.json({ workflow_run_id: "run-1" });
    const { client } = await connect(
      serviceTokenProps({ mcpConfig: { toolsets: [], tools: ["trigger_workflow"] } }),
    );

    const args = {
      key: "welcome",
      recipients: [
        "user-1",
        { id: "user-2", email: "user-2@example.com", name: "User Two" },
        { id: "project-1", collection: "projects", name: "Project" },
      ],
      tenant: { id: "acme", name: "Acme", plan: "enterprise" },
    };
    const result = (await client.callTool({
      name: "trigger_workflow",
      arguments: args,
    })) as CallToolResult;

    expect(result.isError, text(result)).toBeUndefined();
    expect(JSON.parse(calls.at(-1)?.body ?? "{}")).toMatchObject({
      recipients: args.recipients,
      tenant: args.tenant,
    });
  });

  it("forwards fields the compact identify schemas don't list", async () => {
    respond = (call) =>
      call.url.includes("/exchange") ? Response.json({ api_key: "sk" }) : Response.json({});
    const { client } = await connect(
      serviceTokenProps({
        mcpConfig: { toolsets: [], tools: ["bulk_set_tenants", "add_audience_members"] },
      }),
    );

    const tenants = [
      { id: "acme", name: "Acme", settings: { branding: { primary_color: "#000" } } },
    ];
    const members = [{ user: { id: "user-1", email: "user-1@example.com", plan: "pro" } }];
    for (const [name, args, body] of [
      ["bulk_set_tenants", { tenants }, { tenants }],
      ["add_audience_members", { key: "beta", members }, { members }],
    ] as const) {
      const result = (await client.callTool({ name, arguments: args })) as CallToolResult;
      expect(result.isError, `${name}: ${text(result)}`).toBeUndefined();
      expect(JSON.parse(calls.at(-1)?.body ?? "{}")).toEqual(body);
    }
  });

  it("encodes array query params the way the Knock SDKs do", async () => {
    respond = (call) =>
      call.url.includes("/exchange")
        ? Response.json({ api_key: "sk" })
        : Response.json({ items: [] });
    const { client } = await connect(serviceTokenProps({ mcpConfig: { toolsets: ["messages"] } }));

    await client.callTool({
      name: "list_messages",
      arguments: { status: ["sent", "delivered"], page_size: 10 },
    });

    const url = new URL(calls.at(-1)?.url ?? "");
    expect(url.searchParams.getAll("status[]")).toEqual(["sent", "delivered"]);
    expect(url.searchParams.get("page_size")).toBe("10");
  });

  it("hides write tools under readonly, including start_agent_session", async () => {
    const { client, instructions } = await connect(
      serviceTokenProps({ mcpConfig: { readonly: true } }),
    );
    const names = (await client.listTools()).tools.map((t) => t.name);

    expect(names).toContain("list_workflows");
    expect(names).toContain("get_agent_session");
    expect(names).not.toContain("upsert_workflow");
    expect(names).not.toContain("start_agent_session");
    expect(instructions).toContain("Read-only");
  });

  it("reports unknown URL values in the instructions", async () => {
    const { instructions } = await connect(
      serviceTokenProps({ mcpConfig: { toolsets: ["workflows", "nope"], tools: ["ghost"] } }),
    );
    expect(instructions).toContain("Ignored unknown toolsets: nope");
    expect(instructions).toContain("Ignored unknown tools: ghost");
  });
});

describe("exec mode", () => {
  it("lists exec_read and exec_write plus the hand-written tools", async () => {
    const { client, instructions } = await connect(
      serviceTokenProps({ mcpConfig: { mode: "exec", toolsets: ["all"] } }),
    );
    const names = (await client.listTools()).tools.map((t) => t.name).sort();

    expect(names).toEqual([
      "exec_read",
      "exec_write",
      "get_agent_session",
      "learn",
      "search_documentation",
      "start_agent_session",
    ]);
    expect(instructions).toContain("exec mode");
  });

  it("finds, describes and calls tools", async () => {
    respond = () => Response.json({ entries: [] });
    const { client } = await connect(serviceTokenProps({ mcpConfig: { mode: "exec" } }));

    const search = text(
      await client.callTool({
        name: "exec_read",
        arguments: { command: "search", query: "list workflows" },
      }),
    );
    expect(search.split("\n")[0]).toMatch(/^list_workflows — /);

    const info = JSON.parse(
      text(
        await client.callTool({
          name: "exec_read",
          arguments: { command: "info", tool: "list_workflows" },
        }),
      ),
    );
    expect(info).toMatchObject({
      name: "list_workflows",
      call_with: "exec_read",
      input_schema: { type: "object" },
    });

    await client.callTool({
      name: "exec_read",
      arguments: { command: "call", tool: "list_workflows", args: { limit: 1 } },
    });
    expect(calls[0].url).toBe("https://control.knock.test/v1/workflows?limit=1");
  });

  it("serves the same trimmed schemas as tools mode, with loosened fields naming a learn topic", async () => {
    const { client } = await connect(serviceTokenProps({ mcpConfig: { mode: "exec" } }));

    const info = JSON.parse(
      text(
        await client.callTool({
          name: "exec_read",
          arguments: { command: "info", tool: "upsert_workflow" },
        }),
      ),
    );
    expect(info.input_schema).toEqual(getRegistry().byName.get("upsert_workflow")?.inputSchema);
    expect(info.input_schema.$defs.WorkflowStep.description).toContain(
      'learn with topic "workflows"',
    );
  });

  it("refuses to run write tools through exec_read", async () => {
    const { client } = await connect(serviceTokenProps({ mcpConfig: { mode: "exec" } }));

    const result = (await client.callTool({
      name: "exec_read",
      arguments: { command: "call", tool: "archive_workflow", args: { workflow_key: "w" } },
    })) as CallToolResult;

    expect(result.isError).toBe(true);
    expect(text(result)).toContain("exec_write");
    expect(calls).toHaveLength(0);
  });

  it("doesn't list or mention exec_write when the session is read-only", async () => {
    const { client, instructions } = await connect(
      serviceTokenProps({ mcpConfig: { mode: "exec", readonly: true } }),
    );
    const names = (await client.listTools()).tools.map((t) => t.name);
    expect(names).toContain("exec_read");
    expect(names).not.toContain("exec_write");
    expect(instructions).not.toContain("exec_write");
  });
});

describe("confirmation", () => {
  const tokenFrom = (result: unknown) => /"confirmation_token": "([^"]+)"/.exec(text(result))?.[1];

  it("summarizes a broadcast send, then sends only with that token, once", async () => {
    respond = (call) =>
      call.method === "GET"
        ? Response.json({
            key: "sale",
            name: "Spring sale",
            status: "draft",
            target_audience_key: null,
          })
        : Response.json({ status: "sent" });
    const { client } = await connect(
      serviceTokenProps({ mcpConfig: { toolsets: ["broadcasts"] } }),
    );
    const names = (await client.listTools()).tools.map((t) => t.name);
    expect(names).toEqual(expect.arrayContaining(["send_broadcast", "send_broadcast_prepare"]));

    const unconfirmed = (await client.callTool({
      name: "send_broadcast",
      arguments: { broadcast_key: "sale", confirmation_token: "made-up" },
    })) as CallToolResult;
    expect(unconfirmed.isError).toBe(true);
    expect(calls).toHaveLength(0);

    const prepared = await client.callTool({
      name: "send_broadcast_prepare",
      arguments: { broadcast_key: "sale" },
    });
    expect(text(prepared)).toContain('Sends the broadcast "Spring sale" now to EVERY user');
    expect(calls.map((c) => c.method)).toEqual(["GET"]);
    const token = tokenFrom(prepared);
    expect(token).toBeTruthy();

    const changed = (await client.callTool({
      name: "send_broadcast",
      arguments: { broadcast_key: "other", confirmation_token: token },
    })) as CallToolResult;
    expect(text(changed)).toContain("arguments differ");

    const sent = (await client.callTool({
      name: "send_broadcast",
      arguments: { broadcast_key: "sale", confirmation_token: token },
    })) as CallToolResult;
    expect(sent.isError).toBeUndefined();
    expect(calls.at(-1)).toMatchObject({
      method: "PUT",
      url: "https://control.knock.test/v1/broadcasts/sale/send",
    });

    const again = (await client.callTool({
      name: "send_broadcast",
      arguments: { broadcast_key: "sale", confirmation_token: token },
    })) as CallToolResult;
    expect(text(again)).toContain("already used or expired");
  });

  it("stops at the prepare step when the record doesn't exist", async () => {
    respond = (call) =>
      call.url.includes("/exchange")
        ? Response.json({ api_key: "sk" })
        : Response.json({ message: "not found" }, { status: 404 });
    const { client } = await connect(
      serviceTokenProps({ mcpConfig: { toolsets: ["recipients"] } }),
    );

    const prepared = (await client.callTool({
      name: "delete_user_prepare",
      arguments: { user_id: "ghost" },
    })) as CallToolResult;
    expect(prepared.isError).toBe(true);
    expect(text(prepared)).toContain('There\'s no user "ghost"');
    expect(calls.filter((c) => c.method === "DELETE")).toHaveLength(0);
  });

  it("lists the commits a promotion would move", async () => {
    respond = (call) => {
      if (call.url.includes("/v1/environments"))
        return Response.json({
          entries: [
            { slug: "production", order: 2 },
            { slug: "development", order: 0 },
            { slug: "staging", order: 1 },
          ],
        });
      return Response.json({
        entries: [
          {
            commit_message: "New welcome copy",
            resource: { type: "workflow", identifier: "welcome" },
          },
        ],
        page_info: { after: null },
      });
    };
    const { client } = await connect(serviceTokenProps());

    const prepared = await client.callTool({
      name: "promote_all_commits_prepare",
      arguments: { to_environment: "production" },
    });
    expect(text(prepared)).toContain(
      "Promotes 1 commit from the staging environment to production",
    );
    expect(text(prepared)).toContain("- workflow welcome: New welcome copy");
    expect(calls.at(-1)?.url).toContain("environment=staging");
  });

  it("requires the token through exec_write too, and hides both tools when read-only", async () => {
    const exec = await connect(serviceTokenProps({ mcpConfig: { mode: "exec" } }));
    const result = (await exec.client.callTool({
      name: "exec_write",
      arguments: { command: "call", tool: "rebase_branch", args: { branch_slug: "my-branch" } },
    })) as CallToolResult;
    expect(result.isError).toBe(true);
    expect(text(result)).toContain("rebase_branch_prepare");
    expect(calls).toHaveLength(0);

    const readonly = await connect(serviceTokenProps({ mcpConfig: { readonly: true } }));
    const names = (await readonly.client.listTools()).tools.map((t) => t.name);
    expect(names).not.toContain("commit_all_changes");
    expect(names).not.toContain("commit_all_changes_prepare");
  });
});

describe("learn", () => {
  it("lists topics, and serves a topic and its files", async () => {
    const { client, instructions } = await connect(serviceTokenProps());
    const learn = (await client.listTools()).tools.find((t) => t.name === "learn");
    expect(learn?.description).toContain("- workflows:");
    expect(learn?.annotations?.readOnlyHint).toBe(true);
    expect(instructions).toContain("learn");

    const topic = text(await client.callTool({ name: "learn", arguments: { topic: "workflows" } }));
    expect(topic).toContain("`WorkflowDelayStep.json`");

    const delay = JSON.parse(
      text(
        await client.callTool({
          name: "learn",
          arguments: { topic: "workflows", file: "WorkflowDelayStep.json" },
        }),
      ),
    );
    expect(delay.properties.type).toBeDefined();

    const preferences = text(
      await client.callTool({ name: "learn", arguments: { topic: "preferences" } }),
    );
    expect(preferences).toContain('"commercial_subscribed"');
    expect(calls).toHaveLength(0);
  });

  it("names the topics and files it has when asked for one it doesn't", async () => {
    const { client } = await connect(serviceTokenProps());

    const topic = (await client.callTool({
      name: "learn",
      arguments: { topic: "nope" },
    })) as CallToolResult;
    expect(topic.isError).toBe(true);
    expect(text(topic)).toContain("preferences");

    const file = (await client.callTool({
      name: "learn",
      arguments: { topic: "workflows", file: "Nope.json" },
    })) as CallToolResult;
    expect(file.isError).toBe(true);
    expect(text(file)).toContain("WorkflowDelayStep.json");
  });
});

describe("v1 grants", () => {
  it("keeps a read-only code-mode grant read-only in exec mode, with the Knock agent", async () => {
    const { session } = buildKnockServer({
      env,
      props: {
        tokenId: "token-1",
        clientId: "client-1",
        selectedGroups: ["code-mode-mapi", "knock-agent", "documentation"],
        mapiAccessMode: "read",
      },
    });

    expect(session.config).toMatchObject({ mode: "exec", readonly: true, source: "v1_grant" });
    expect(session.selected.every((t) => t.annotations.readOnlyHint)).toBe(true);
    expect([...session.handwritten].sort()).toEqual([
      "get_agent_session",
      "learn",
      "search_documentation",
      "start_agent_session",
    ]);
  });
});
