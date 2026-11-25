import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import type { FeedbackReport } from "@posthog/mcp";
import { PostHog } from "posthog-node";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildKnockServer } from "./build-server";
import { feedbackRequest } from "./feedback";
import { instrumentPostHogMcp } from "./posthog";
import type { Props } from "./types";

const report = (overrides: Partial<FeedbackReport> = {}): FeedbackReport => ({
  feedbackType: "issue",
  summary: "upsert_workflow's 422 doesn't name the invalid step.",
  extras: {},
  raw: {},
  ...overrides,
});

describe("feedbackRequest", () => {
  it("maps a report onto Knock's feedback body", () => {
    expect(
      feedbackRequest(
        report({
          details: "Sent a delay step without duration.",
          frictionPoints: "Had to guess which step was wrong.",
          suggestedImprovement: "Include the step ref in the error.",
          toolName: "upsert_workflow",
          sentiment: "negative",
          taskCompleted: true,
          extras: { task: "Add a delay to welcome", product: "workflows" },
          raw: { llm_model: "claude-opus-5-5" },
        }),
      ),
    ).toEqual({
      message:
        "upsert_workflow's 422 doesn't name the invalid step.\n\nSent a delay step without duration.",
      context: {
        source: "mcp",
        type: "issue",
        tool: "upsert_workflow",
        task: "Add a delay to welcome",
        product: "workflows",
        actual: "Had to guess which step was wrong.",
        expected: "Include the step ref in the error.",
        model: "claude-opus-5-5",
        sentiment: "negative",
        task_completed: true,
      },
    });
  });

  it("drops an unknown model and empty fields", () => {
    expect(feedbackRequest(report({ raw: { llm_model: "unknown" } }))).toEqual({
      message: "upsert_workflow's 422 doesn't name the invalid step.",
      context: { source: "mcp", type: "issue" },
    });
  });

  it("falls back to the suggestion, and sends nothing when the report is empty", () => {
    expect(
      feedbackRequest(report({ summary: "", suggestedImprovement: "Add a bulk delete tool." }))
        ?.message,
    ).toBe("Add a bulk delete tool.");
    expect(feedbackRequest(report({ summary: " " }))).toBeUndefined();
  });
});

describe("send_feedback", () => {
  const env = {
    KNOCK_CONTROL_URL: "https://control.knock.test",
    KNOCK_API_URL: "https://api.knock.test",
    POSTHOG_PROJECT_TOKEN: "phc_test",
    POSTHOG_HOST: "http://127.0.0.1:1",
  } as unknown as Env;
  const props: Props = {
    authKind: "service_token",
    serviceToken: "knock_st_test",
    clientId: "knock-mcp-service-token",
    accountSlug: "acme",
  };

  let fetches: { url: string; method: string; body?: string }[];
  let status: number;

  beforeEach(() => {
    fetches = [];
    status = 201;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string, init: RequestInit = {}) => {
        fetches.push({
          url: String(input),
          method: init.method ?? "GET",
          body: typeof init.body === "string" ? init.body : undefined,
        });
        return Response.json({}, { status });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  async function session() {
    let posthog: PostHog | undefined;
    const { server } = buildKnockServer({
      env,
      props,
      instrument: (built, hooks) => {
        posthog = instrumentPostHogMcp(built, env, props, vi.fn(), hooks);
        return { collectsFeedback: true };
      },
    });
    const captured: { event: string; properties?: Record<string, unknown> }[] = [];
    vi.spyOn(posthog!, "capture").mockImplementation((message) => {
      captured.push(message as (typeof captured)[number]);
    });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "claude-code", version: "1.0.0" });
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    return { client, captured };
  }

  const feedback = {
    name: "send_feedback",
    arguments: {
      feedback_type: "missing_capability",
      summary: "No tool to archive many messages at once.",
      task: "Clean up a user's feed",
      llm_model: "claude-opus-5-5",
    },
  };

  it("is listed in place of get_more_tools", async () => {
    const { client } = await session();
    const names = (await client.listTools()).tools.map((t) => t.name);
    expect(names).toContain("send_feedback");
    expect(names).not.toContain("get_more_tools");
  });

  it("sends the report to Knock and records it in PostHog", async () => {
    const { client, captured } = await session();
    const result = (await client.callTool(feedback)) as CallToolResult;
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect((result.content[0] as { text: string }).text).toContain("sent to the Knock team");
    const post = fetches.find((f) => f.url.endsWith("/v1/feedback"));
    expect(post?.method).toBe("POST");
    expect(JSON.parse(post?.body ?? "")).toEqual({
      message: "No tool to archive many messages at once.",
      context: {
        source: "mcp",
        type: "missing_capability",
        task: "Clean up a user's feed",
        model: "claude-opus-5-5",
      },
    });
    const event = captured.find((e) => e.event === "$mcp_feedback");
    expect(event?.properties).toMatchObject({
      $mcp_feedback_type: "missing_capability",
      $mcp_feedback_task: "Clean up a user's feed",
    });
  });

  it("serves its own send_feedback, sent to Knock, when PostHog isn't instrumenting", async () => {
    const { server } = buildKnockServer({ env, props });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "claude-code", version: "1.0.0" });
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const tools = (await client.listTools()).tools;
    expect(tools.filter((t) => t.name === "send_feedback")).toHaveLength(1);
    const result = (await client.callTool(feedback)) as CallToolResult;
    expect(result.isError).toBeFalsy();
    expect((result.content[0] as { text: string }).text).toContain("sent to the Knock team");
    const post = fetches.find((f) => f.url.endsWith("/v1/feedback"));
    expect(JSON.parse(post?.body ?? "").context).toMatchObject({
      type: "missing_capability",
      task: "Clean up a user's feed",
    });
  });

  it("caps long free-text fields so Knock accepts the report", () => {
    const body = feedbackRequest(report({ frictionPoints: "x".repeat(100_000) }));
    expect((body?.context.actual as string).length).toBe(4_000);
  });

  it("still records the report in PostHog when Knock rejects it", async () => {
    status = 500;
    const { client, captured } = await session();
    const result = (await client.callTool(feedback)) as CallToolResult;
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(result.isError).toBeFalsy();
    expect((result.content[0] as { text: string }).text).not.toContain("Knock team");
    expect(captured.some((e) => e.event === "$mcp_feedback")).toBe(true);
  });
});
