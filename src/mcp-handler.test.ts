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
  CONFIRMATION_SIGNING_KEY: "0123456789abcdef0123456789abcdef",
} as unknown as Env;

const props = (extra: Partial<Props> = {}): Props => ({
  authKind: "service_token",
  serviceToken: "knock_st_test",
  clientId: "client-1",
  ...extra,
});

/** An AuthKit session. */
const oauthProps = (extra: Partial<Props>): Props => ({
  authKind: "oauth",
  subjectToken: "authkit-jwt",
  clientId: "client-1",
  site: "us1",
  userId: "user-1",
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
async function connect(era: "2025" | "2026", requestProps?: Props) {
  const client = new Client(
    { name: "test", version: "1.0.0" },
    era === "2026" ? { versionNegotiation: { mode: "auto" } } : {},
  );
  await client.connect(
    new StreamableHTTPClientTransport(new URL(ENDPOINT), {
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

let upstream: { url: string; method: string }[];
let respond: (url: string) => Response;

beforeEach(() => {
  upstream = [];
  keptAlive = [];
  respond = () => Response.json({ ok: true });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string, init: RequestInit = {}) => {
      upstream.push({ url: String(input), method: init.method ?? "GET" });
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
  it("negotiate their protocol and list the same tools", async () => {
    const client = await connect(era);
    expect(client.getNegotiatedProtocolVersion()).toBe(version);
    const names = (await client.listTools()).tools.map((t) => t.name);
    expect(names).toEqual(
      expect.arrayContaining([
        "list_workflows",
        "get_tool_schema",
        "learn",
        "start_agent_session",
        "send_feedback",
      ]),
    );
  });

  it("get the tools their v1 URL groups select", async () => {
    const readOnly = await connect(
      era,
      oauthProps({ mcpConfig: { groups: ["code-mode-mapi"], mapi: "read" } }),
    );
    const names = (await readOnly.listTools()).tools.map((t) => t.name);
    expect(names).toContain("exec_read");
    expect(names).not.toContain("exec_write");
  });

  it("get no write tools under a read-only consent grant, whatever the URL says", async () => {
    const client = await connect(
      era,
      oauthProps({ readOnlyTools: true, mcpConfig: { mode: "exec", readonly: false } }),
    );
    const names = (await client.listTools()).tools.map((t) => t.name);
    expect(names).toEqual(expect.arrayContaining(["exec", "start_agent_session"]));
    expect(names).not.toContain("analytics_query");
    expect(client.getInstructions()).toContain("This sign-in allows read access only");
  });

  it("get the tools their URL selects, over v1 groups", async () => {
    const client = await connect(
      era,
      oauthProps({
        mcpConfig: {
          groups: ["code-mode-mapi"],
          mode: "tools",
          toolsets: ["broadcasts"],
          readonly: true,
        },
      }),
    );
    const names = (await client.listTools()).tools.map((t) => t.name);
    expect(names).toContain("list_broadcasts");
    expect(names).not.toContain("send_broadcast");
    expect(names).not.toContain("exec_read");
    const list = (await client.listTools()).tools.find((t) => t.name === "list_broadcasts");
    expect(list?.inputSchema.properties).toHaveProperty("environment");
  });

  it("read learn resources and complete their names", async () => {
    const client = await connect(era);
    const { contents } = await client.readResource({ uri: "skill://workflows/SKILL.md" });
    expect((contents[0] as { text: string }).text).toContain("workflow");
    const { completion } = await client.complete({
      ref: { type: "ref/resource", uri: "skill://{topic}/references/{file}" },
      argument: { name: "topic", value: "work" },
    });
    expect(completion.values).toEqual(["workflows"]);
  });

  it("confirm an action across requests, and only for the caller who prepared it", async () => {
    const config = { mcpConfig: { mode: "tools" as const, toolsets: ["version_control"] } };
    const client = await connect(era, props(config));
    const args = { branch_slug: "my-branch" };
    const prepared = await client.callTool({ name: "rebase_branch_prepare", arguments: args });
    const token = /"confirmation_token": "([^"]+)"/.exec(text(prepared))?.[1];
    expect(token).toBeTruthy();
    const confirmed = { name: "rebase_branch", arguments: { ...args, confirmation_token: token } };

    const stranger = await connect(era, props({ ...config, serviceToken: "knock_st_other" }));
    expect((await stranger.callTool(confirmed)).isError).toBe(true);
    expect(upstream).toEqual([]);

    expect((await client.callTool(confirmed)).isError).toBeFalsy();
    expect(upstream.map((r) => r.method)).toEqual(["PUT"]);
  });

  it("are pointed at the new name of a v1 tool, and told about unknown ones", async () => {
    const client = await connect(era);
    for (const [name, message] of [
      ["stop_knock_agent", "stop_agent_session"],
      ["get_more_tools", "use send_feedback"],
      ["nonsense", "No tool named nonsense"],
    ]) {
      const result = await client.callTool({ name, arguments: {} });
      expect(result.isError).toBe(true);
      expect(text(result)).toContain(message);
    }
  });

  it("aren't offered tool-list notifications, which the server never sends", async () => {
    const client = await connect(era);
    expect(client.getServerCapabilities()?.tools?.listChanged).not.toBe(true);
  });

  it("stop an agent run", async () => {
    const client = await connect(era);
    const stopped = await client.callTool({
      name: "stop_agent_session",
      arguments: { session_id: SESSION_ID },
    });
    expect(stopped.isError).toBeFalsy();
    expect(text(stopped)).toContain("Stop requested");
    expect(upstream).toEqual([
      { url: `https://control.knock.test/agent/session/${SESSION_ID}/stop`, method: "POST" },
    ]);
  });

  it("hear when a run couldn't be stopped", async () => {
    respond = () => Response.json({ error: "session not found" }, { status: 400 });
    const client = await connect(era);
    const stopped = await client.callTool({
      name: "stop_agent_session",
      arguments: { session_id: SESSION_ID },
    });
    expect(stopped.isError).toBe(true);
    expect(text(stopped)).toContain("session not found");
  });
});

describe("cancelling start_agent_session", () => {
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
        { name: "start_agent_session", arguments: { prompt: "Make a workflow" } },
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
    expect(await response.text()).toContain("start_agent_session");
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
        client.callTool({ name: "stop_agent_session", arguments: { session_id: SESSION_ID } }),
      ),
    );
    expect(tokens.sort()).toEqual(callers.map((t) => `Bearer ${t}`));
  });

  it("reuse an exchanged API key for the same caller, and never for another", async () => {
    const used: string[] = [];
    let keys = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string, init: RequestInit = {}) => {
        const authorization = new Headers(init.headers).get("Authorization");
        if (String(input).includes("/exchange")) {
          return Response.json({ api_key: `sk_${++keys}_for_${authorization}` });
        }
        used.push(authorization ?? "");
        return Response.json({ id: "u1" });
      }),
    );
    const config = { mcpConfig: { mode: "tools" as const, toolsets: ["recipients"] } };
    for (const serviceToken of ["knock_st_one", "knock_st_two", "knock_st_one", "knock_st_two"]) {
      const client = await connect("2026", props({ ...config, serviceToken }));
      await client.callTool({ name: "get_user", arguments: { user_id: "u1" } });
    }
    expect(used).toEqual([
      "Bearer sk_1_for_Bearer knock_st_one",
      "Bearer sk_2_for_Bearer knock_st_two",
      "Bearer sk_1_for_Bearer knock_st_one",
      "Bearer sk_2_for_Bearer knock_st_two",
    ]);
  });
});
