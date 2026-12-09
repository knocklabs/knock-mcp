import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import * as Sentry from "@sentry/cloudflare";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildMcpServer } from "./knock-mcp";
import { createMcpApiHandler } from "./mcp-handler";
import type { Props } from "./types";

vi.mock("@sentry/cloudflare", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@sentry/cloudflare")>()),
  captureException: vi.fn(),
}));

const ENDPOINT = "https://mcp.knock.app/mcp";
const SESSION_ID = "3f0c8a52-5f0e-4a53-9d2c-6f0f8f7f2a11";

const env = {
  KNOCK_CONTROL_URL: "https://control.knock.test",
  KNOCK_API_URL: "https://api.knock.test",
} as unknown as Env;

const props = (extra: Partial<Props> = {}): Props => ({
  authKind: "service_token",
  serviceToken: "knock_st_test",
  clientId: "client-1",
  ...extra,
});

const handler = createMcpApiHandler(buildMcpServer);

/** Promises handed to waitUntil: all the runtime still runs once a client has gone. */
let keptAlive: Promise<unknown>[] = [];

function send(request: Request, requestProps: Props | undefined = props()): Promise<Response> {
  const ctx = {
    props: requestProps,
    waitUntil: (promise: Promise<unknown>) => keptAlive.push(promise),
    passThroughOnException: () => {},
  };
  return handler.fetch(request, env, ctx as unknown as ExecutionContext);
}

/** Every request gets its own server, the way requests reach different isolates. */
async function connect(era: "2025" | "2026", requestProps?: Props, query = "") {
  const client = new Client(
    { name: "test", version: "1.0.0" },
    era === "2026" ? { versionNegotiation: { mode: "auto" } } : {},
  );
  await client.connect(
    new StreamableHTTPClientTransport(new URL(`${ENDPOINT}${query}`), {
      fetch: (url, init) => send(new Request(url, init), requestProps),
    }),
  );
  return client;
}

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "Mcp-Protocol-Version": "2025-06-18",
      ...headers,
    },
    body: JSON.stringify(body),
  });
const listTools = { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} };

let upstream: { url: string; method: string; headers?: Headers; body?: string }[];
let respond: (url: string) => Response;

beforeEach(() => {
  upstream = [];
  keptAlive = [];
  respond = () => Response.json({ ok: true });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string, init: RequestInit = {}) => {
      upstream.push({
        url: String(input),
        method: init.method ?? "GET",
        headers: new Headers(init.headers),
        ...(typeof init.body === "string" ? { body: init.body } : {}),
      });
      return respond(String(input));
    }),
  );
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const text = (result: unknown) => (result as { content: { text: string }[] }).content[0].text;

describe.each([
  ["2025", "2025-11-25"],
  ["2026", "2026-07-28"],
] as const)("%s clients", (era, version) => {
  it("negotiate their protocol and list every tool by default", async () => {
    const client = await connect(era);
    expect(client.getNegotiatedProtocolVersion()).toBe(version);
    const names = (await client.listTools()).tools.map((t) => t.name);
    expect(names).toEqual(
      expect.arrayContaining([
        "list_workflows",
        "upsert_workflow",
        "commit_all_changes",
        "list_messages",
        "trigger_workflow",
        "identify_user",
        "start_knock_agent",
        "search_documentation",
        "get_tool_schema",
      ]),
    );
  });

  it("see large fields summarized, and fetch them with get_tool_schema", async () => {
    const client = await connect(era);
    const { tools } = await client.listTools();
    const upsert = tools.find((t) => t.name === "upsert_workflow")!;
    expect(JSON.stringify(upsert.inputSchema).length).toBeLessThan(6_000);
    expect(JSON.stringify(upsert.inputSchema)).toContain("get_tool_schema");

    const steps = await client.callTool({
      name: "get_tool_schema",
      arguments: { tool: "upsert_workflow", field: "workflow.steps" },
    });
    expect(steps.isError).toBeFalsy();
    expect(text(steps)).toContain("WorkflowEmailStep");

    const email = await client.callTool({
      name: "get_tool_schema",
      arguments: { tool: "upsert_workflow", definition: "WorkflowEmailStep" },
    });
    expect(email.isError).toBeFalsy();
    expect(text(email)).toContain('"template"');
  });

  it("are told the full schema's errors when a summarized field is wrong", async () => {
    const client = await connect(era);
    const result = await client.callTool({
      name: "upsert_workflow",
      arguments: {
        workflow_key: "welcome",
        workflow: { name: "Welcome", steps: [{ type: "nope" }] },
      },
    });
    expect(result.isError).toBe(true);
    expect(text(result)).toContain("Invalid arguments for upsert_workflow");
    expect(upstream).toHaveLength(0);
  });

  it("get the tools their URL selects, as JSON Schema with hints", async () => {
    const client = await connect(era, props(), "?toolsets=commits&tools=get_user&readonly=true");
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name);
    expect(names).toEqual(expect.arrayContaining(["list_commits", "get_user"]));
    expect(names).not.toContain("commit_all_changes");
    expect(names).not.toContain("list_workflows");
    const getUser = tools.find((t) => t.name === "get_user")!;
    expect(getUser.inputSchema).toMatchObject({
      type: "object",
      required: ["user_id"],
      properties: { user_id: { type: "string" }, environment: { type: "string" } },
    });
    expect(getUser.annotations).toMatchObject({ readOnlyHint: true, title: "Get user" });
  });

  it("get a readable error for a tool they don't have", async () => {
    const readOnly = await connect(era, props(), "?toolsets=workflows&readonly=true");
    const cases = {
      nonsense: "Tool nonsense not found",
      constructor: "Tool constructor not found",
      upsert_workflow: "Tool upsert_workflow changes data, and this connection is read-only.",
      get_user: "Add toolsets=users (or tools=get_user) to the MCP URL",
      execute_mapi_write: "Code mode was removed",
    };
    for (const [name, message] of Object.entries(cases)) {
      const result = await readOnly.callTool({ name, arguments: {} });
      expect(result.isError).toBe(true);
      expect(text(result)).toContain(message);
    }
  });

  it("call a Management API tool with the session's credentials", async () => {
    respond = () => Response.json({ entries: [{ key: "welcome" }] });
    const client = await connect(era);
    const result = await client.callTool({
      name: "list_workflows",
      arguments: { environment: "development", limit: 5 },
    });
    expect(result.isError).toBeFalsy();
    expect(text(result)).toContain("welcome");
    expect(upstream).toHaveLength(1);
    expect(upstream[0].url).toBe(
      "https://control.knock.test/v1/workflows?environment=development&limit=5",
    );
    expect(upstream[0].headers?.get("Authorization")).toBe("Bearer knock_st_test");
    expect(upstream[0].headers?.get("x-knock-client-id")).toBe("client-1");
  });

  it("call a public API tool with an exchanged environment key", async () => {
    respond = (url) =>
      url.includes("/v1/api_keys/exchange")
        ? Response.json({ api_key: "sk_test_env" })
        : Response.json({ id: "user-1" });
    const client = await connect(
      era,
      props({ serviceToken: `knock_st_${era}` }),
      "?toolsets=users",
    );
    const result = await client.callTool({
      name: "get_user",
      arguments: { user_id: "user 1", environment: "staging" },
    });
    expect(result.isError).toBeFalsy();
    expect(upstream.map((r) => `${r.method} ${r.url}`)).toEqual([
      "POST https://control.knock.test/v1/api_keys/exchange?environment=staging",
      "GET https://api.knock.test/v1/users/user%201",
    ]);
    expect(upstream[1].headers?.get("Authorization")).toBe("Bearer sk_test_env");
  });

  it("are told when arguments don't match the schema, before any request", async () => {
    const client = await connect(era);
    const result = await client.callTool({ name: "get_workflow", arguments: { limit: "x" } });
    expect(result.isError).toBe(true);
    expect(text(result)).toContain("Invalid arguments for get_workflow");
    expect(upstream).toEqual([]);
  });

  it("see the API's error when a call fails", async () => {
    respond = () => Response.json({ message: "not found" }, { status: 404 });
    const client = await connect(era);
    const result = await client.callTool({
      name: "get_workflow",
      arguments: { workflow_key: "missing" },
    });
    expect(result.isError).toBe(true);
    expect(text(result)).toContain("HTTP 404");
    expect(text(result)).toContain("not found");
  });

  it("find and run tools through exec mode", async () => {
    respond = () => Response.json({ entries: [] });
    const client = await connect(era, props(), "?mode=exec&toolsets=all");
    const names = (await client.listTools()).tools.map((t) => t.name);
    expect(names).toEqual(
      expect.arrayContaining([
        "exec_read",
        "exec_write",
        "start_knock_agent",
        "search_documentation",
      ]),
    );
    expect(names).not.toContain("list_workflows");

    const found = await client.callTool({
      name: "exec_read",
      arguments: { command: "search commit" },
    });
    expect(text(found)).toContain("commit_all_changes");

    const refused = await client.callTool({
      name: "exec_read",
      arguments: { command: "call commit_all_changes {}" },
    });
    expect(refused.isError).toBe(true);
    expect(text(refused)).toContain("Use exec_write");

    const listed = await client.callTool({
      name: "exec_read",
      arguments: { command: 'call list_workflows {"limit": 2}' },
    });
    expect(listed.isError).toBeFalsy();
    expect(upstream.at(-1)?.url).toBe("https://control.knock.test/v1/workflows?limit=2");
  });

  it("don't get exec_write on a read-only connection", async () => {
    const client = await connect(era, props({ readOnlyGrant: true }), "?mode=exec");
    const names = (await client.listTools()).tools.map((t) => t.name);
    expect(names).toContain("exec_read");
    expect(names).not.toContain("exec_write");
  });

  it("aren't offered tool-list notifications, which the server never sends", async () => {
    const client = await connect(era);
    expect(client.getServerCapabilities()?.tools?.listChanged).not.toBe(true);
  });

  it("stop an agent run", async () => {
    const client = await connect(era);
    const stopped = await client.callTool({
      name: "stop_knock_agent",
      arguments: { session_id: SESSION_ID },
    });
    expect(stopped.isError).toBeFalsy();
    expect(text(stopped)).toContain("Stop requested");
    expect(upstream.map(({ url, method }) => ({ url, method }))).toEqual([
      { url: `https://control.knock.test/agent/session/${SESSION_ID}/stop`, method: "POST" },
    ]);
  });

  it("hear when a run couldn't be stopped", async () => {
    respond = () => Response.json({ error: "session not found" }, { status: 400 });
    const client = await connect(era);
    const stopped = await client.callTool({
      name: "stop_knock_agent",
      arguments: { session_id: SESSION_ID },
    });
    expect(stopped.isError).toBe(true);
    expect(text(stopped)).toContain("session not found");
  });
});

describe("cancelling start_knock_agent", () => {
  async function cancelled(era: "2025" | "2026") {
    let startedRun = () => {};
    const started = new Promise<void>((resolve) => (startedRun = resolve));
    vi.stubGlobal(
      "fetch",
      vi.fn((input: string, init: RequestInit = {}) => {
        upstream.push({ url: String(input), method: init.method ?? "GET" });
        if (String(input).endsWith("/stop")) return Promise.resolve(Response.json({ ok: true }));
        // A run that streams until its connection is aborted.
        const body = new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(new TextEncoder().encode('{"type":"runStart","value":{}}\n'));
            init.signal?.addEventListener("abort", () =>
              controller.error(new DOMException("aborted", "AbortError")),
            );
          },
        });
        setTimeout(startedRun, 10);
        return Promise.resolve(new Response(body, { status: 200 }));
      }),
    );
    const client = await connect(era);
    const abort = new AbortController();
    const call = client
      .callTool(
        { name: "start_knock_agent", arguments: { prompt: "Make a workflow" } },
        { signal: abort.signal },
      )
      .catch(() => undefined);
    await started;
    abort.abort();
    await call;
    if (era === "2026") await Promise.all(keptAlive);
    else await new Promise((resolve) => setTimeout(resolve, 20));
    return upstream.filter((r) => r.url.endsWith("/stop")).length;
  }

  it("stops the run on 2026-07-28, where a disconnect is a cancellation", async () => {
    expect(await cancelled("2026")).toBe(1);
  });

  it("leaves the run going on 2025-era protocols, where it isn't", async () => {
    expect(await cancelled("2025")).toBe(0);
  });
});

describe("requests", () => {
  it("accept a session ID from before, and refuse GET and DELETE", async () => {
    const response = await send(post(listTools, { "Mcp-Session-Id": "old-session" }));
    expect(response.status).toBe(200);
    expect(await response.text()).toContain("list_workflows");
    for (const method of ["GET", "DELETE"]) {
      const request = new Request(ENDPOINT, { method, headers: { Accept: "text/event-stream" } });
      expect((await send(request)).status).toBe(405);
    }
  });

  it("accept any Origin, logging the ones that aren't local", async () => {
    for (const origin of ["https://claude.ai", "http://localhost:6274"]) {
      expect((await send(post(listTools, { Origin: origin }))).status).toBe(200);
    }
    expect(vi.mocked(console.log).mock.calls).toEqual([
      [JSON.stringify({ event: "mcp_browser_origin", hostname: "claude.ai", method: "POST" })],
    ]);
  });

  it("ask for a new sign-in when the grant has no credentials or client ID", async () => {
    for (const [bad, message] of [
      [{ clientId: "c" }, "missing Knock credentials"],
      [{ serviceToken: "knock_st_test" }, "missing clientId"],
      [null, "missing Knock credentials"],
    ] as const) {
      const response = await send(post(listTools), bad as unknown as Props);
      expect(response.status).toBe(401);
      expect(response.headers.get("WWW-Authenticate")).toContain(
        'resource_metadata="https://mcp.knock.app/.well-known/oauth-protected-resource/mcp"',
      );
      expect(await response.text()).toContain(message);
    }
  });

  it("report a server that can't be built, without saying why to the client", async () => {
    const capture = vi.mocked(Sentry.captureException).mockClear();
    const broken = createMcpApiHandler(() => {
      throw new Error("secret detail");
    });
    const ctx = { props: props(), waitUntil: () => {} } as unknown as ExecutionContext;
    const response = await broken.fetch(post(listTools), env, ctx);
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("secret detail");
    expect(capture).toHaveBeenCalledTimes(1);
  });

  it("stream on 2026-07-28 from the start, even for a call without progress", async () => {
    const request = new Request(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "Mcp-Protocol-Version": "2026-07-28",
        "Mcp-Method": "tools/list",
      },
      body: JSON.stringify({
        ...listTools,
        params: {
          _meta: {
            "io.modelcontextprotocol/protocolVersion": "2026-07-28",
            "io.modelcontextprotocol/clientInfo": { name: "test", version: "1" },
            "io.modelcontextprotocol/clientCapabilities": {},
          },
        },
      }),
    });
    const response = await send(request);
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("text/event-stream");
  });

  it("accept the deployed domain as Host on localhost, the way wrangler dev sends it", async () => {
    const request = new Request("http://localhost:8788/mcp", post(listTools));
    request.headers.set("Host", "mcp.knock.app");
    expect((await send(request)).status).toBe(200);
  });

  it("never share credentials between two callers at once", async () => {
    const tokens: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_: string, init: RequestInit = {}) => {
        tokens.push(new Headers(init.headers).get("Authorization") ?? "");
        await new Promise((resolve) => setTimeout(resolve, 5));
        return Response.json({ ok: true });
      }),
    );
    const callers = ["knock_st_a", "knock_st_b"];
    const clients = await Promise.all(
      callers.map((serviceToken) => connect("2026", props({ serviceToken }))),
    );
    await Promise.all(
      clients.map((client) =>
        client.callTool({ name: "stop_knock_agent", arguments: { session_id: SESSION_ID } }),
      ),
    );
    expect(tokens.sort()).toEqual(callers.map((t) => `Bearer ${t}`));
  });
});
