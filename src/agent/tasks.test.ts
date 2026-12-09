import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildMcpServer } from "../knock-mcp";
import { createMcpApiHandler } from "../mcp-handler";
import type { Props } from "../types";
import { decodeTaskId, encodeTaskId, TASKS_EXTENSION } from "./tasks";

// A short wait, so a test run that never ends turns into a task quickly.
vi.mock("./tasks", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./tasks")>()),
  TASK_START_BUDGET_MS: 30,
}));

const ENDPOINT = "https://mcp.knock.app/mcp";
const SESSION_ID = "3f0c8a52-5f0e-4a53-9d2c-6f0f8f7f2a11";
const env = {
  KNOCK_CONTROL_URL: "https://control.knock.test",
  KNOCK_API_URL: "https://api.knock.test",
  CONFIRMATION_SIGNING_KEY: "0123456789abcdef0123456789abcdef",
} as unknown as Env;
const props: Props = { authKind: "service_token", serviceToken: "knock_st_test", clientId: "c1" };
const handler = createMcpApiHandler(buildMcpServer);

const line = (event: unknown) => `${JSON.stringify(event)}\n`;
const text = (value: string) => ({ type: "textContent", value: { type: "complete", value } });

/** A run's event stream: `events`, then (unless `open`) the end of the response. */
function ndjson(events: unknown[], open = false, signal?: AbortSignal | null): Response {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const event of events) controller.enqueue(new TextEncoder().encode(line(event)));
      if (!open) controller.close();
      signal?.addEventListener("abort", () =>
        controller.error(new DOMException("aborted", "AbortError")),
      );
    },
  });
  return new Response(body, { status: 200 });
}

let upstream: { url: string; method: string }[];
let respond: (url: string, init: RequestInit) => Response;

beforeEach(() => {
  upstream = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string, init: RequestInit = {}) => {
      upstream.push({ url: String(input), method: init.method ?? "GET" });
      return respond(String(input), init);
    }),
  );
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** Sends one 2026-07-28 request and returns its JSON-RPC response. */
async function rpc(method: string, params: Record<string, unknown>, tasks = true) {
  const request = new Request(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "Mcp-Protocol-Version": "2026-07-28",
      "Mcp-Method": method,
      ...(typeof params.name === "string" ? { "Mcp-Name": params.name } : {}),
      ...(typeof params.taskId === "string" ? { "Mcp-Name": params.taskId } : {}),
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method,
      params: {
        ...params,
        _meta: {
          "io.modelcontextprotocol/protocolVersion": "2026-07-28",
          "io.modelcontextprotocol/clientInfo": { name: "test", version: "1" },
          "io.modelcontextprotocol/clientCapabilities": tasks
            ? { extensions: { [TASKS_EXTENSION]: {} } }
            : {},
        },
      },
    }),
  });
  const ctx = { props, waitUntil: () => {}, passThroughOnException: () => {} };
  const response = await handler.fetch(request, env, ctx as unknown as ExecutionContext);
  const body = await response.text();
  const data = body
    .split("\n")
    .filter((l) => l.startsWith("data: "))
    .map((l) => JSON.parse(l.slice(6)))
    .find((message) => message.id === 1);
  return (data ?? JSON.parse(body)) as {
    result?: Record<string, any>;
    error?: { code: number; message: string; data?: unknown };
  };
}

const startAgent = (tasks = true) =>
  rpc(
    "tools/call",
    { name: "start_agent_session", arguments: { prompt: "Make a workflow" } },
    tasks,
  );

describe("task IDs", () => {
  it("round-trip the session and start time", () => {
    const createdAt = new Date("2026-12-09T15:00:00.000Z");
    expect(decodeTaskId(encodeTaskId(SESSION_ID, createdAt))).toEqual({
      sessionId: SESSION_ID,
      createdAt,
    });
  });

  it("refuse anything else", () => {
    for (const id of ["", SESSION_ID, `${SESSION_ID}.zz.1`, `not-a-uuid.abc`, `${SESSION_ID}.-1`]) {
      expect(decodeTaskId(id)).toBeUndefined();
    }
  });
});

describe("Knock agent runs as tasks", () => {
  it("advertise the Tasks extension", async () => {
    const { result } = await rpc("server/discover", {});
    expect(result?.capabilities.extensions).toMatchObject({ [TASKS_EXTENSION]: {} });
  });

  it("hand a task-capable client a task once the run outlasts the short wait", async () => {
    respond = (_, init) => ndjson([{ type: "runStart", value: {} }], true, init.signal);
    const { result } = await startAgent();
    expect(result).toMatchObject({ resultType: "task", status: "working", pollIntervalMs: 5000 });
    expect(decodeTaskId(result!.taskId)?.sessionId).toMatch(/^[0-9a-f-]{36}$/);
    // The run carries on in control: nothing asked it to stop.
    expect(upstream.filter((r) => r.url.endsWith("/stop"))).toEqual([]);
  });

  it("answer a quick run directly, task-capable client or not", async () => {
    respond = () => ndjson([{ type: "runStart", value: {} }, text("Done."), { type: "runEnd" }]);
    for (const tasks of [true, false]) {
      const { result } = await startAgent(tasks);
      expect(result?.resultType).toBe("complete");
      expect(result?.content[0].text).toContain("Status: complete");
    }
  });

  it("report a running task with what the agent said last", async () => {
    respond = () => ndjson([{ type: "runStart", value: {} }, text("Drafting the email step.")]);
    const taskId = encodeTaskId(SESSION_ID, new Date("2026-12-09T15:00:00Z"));
    const { result } = await rpc("tasks/get", { taskId });
    expect(result).toMatchObject({
      resultType: "complete",
      taskId,
      status: "working",
      statusMessage: "Drafting the email step.",
      createdAt: "2026-12-09T15:00:00.000Z",
    });
    expect(upstream).toEqual([
      { url: `https://control.knock.test/agent/sessions/${SESSION_ID}`, method: "GET" },
    ]);
  });

  it("inline the tool result once the run ends, errors included", async () => {
    const taskId = encodeTaskId(SESSION_ID, new Date());
    respond = () => ndjson([{ type: "runStart", value: {} }, text("Made it."), { type: "runEnd" }]);
    const done = (await rpc("tasks/get", { taskId })).result;
    expect(done).toMatchObject({ status: "completed" });
    expect(done?.result.content[0].text).toContain("Made it.");
    expect(done?.result.isError).toBeUndefined();

    respond = () =>
      ndjson([
        { type: "runStart", value: {} },
        { type: "runError", value: {} },
      ]);
    const failed = (await rpc("tasks/get", { taskId })).result;
    expect(failed).toMatchObject({ status: "completed", result: { isError: true } });
  });

  it("stop the run on tasks/cancel", async () => {
    respond = () => Response.json({ ok: true });
    const { result } = await rpc("tasks/cancel", { taskId: encodeTaskId(SESSION_ID, new Date()) });
    expect(result).toMatchObject({ resultType: "complete" });
    expect(upstream).toEqual([
      { url: `https://control.knock.test/agent/session/${SESSION_ID}/stop`, method: "POST" },
    ]);
  });

  it("refuse unknown tasks, and clients that didn't declare the extension", async () => {
    respond = () => Response.json({ error: "not found" }, { status: 404 });
    const taskId = encodeTaskId(SESSION_ID, new Date());
    expect((await rpc("tasks/get", { taskId: "nope" })).error?.code).toBe(-32602);
    expect((await rpc("tasks/get", { taskId })).error?.code).toBe(-32602);
    expect((await rpc("tasks/get", { taskId }, false)).error).toMatchObject({
      code: -32021,
      data: { requiredCapabilities: { extensions: { [TASKS_EXTENSION]: {} } } },
    });
  });
});
