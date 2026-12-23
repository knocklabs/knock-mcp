import { describe, expect, it } from "vitest";

import { getRegistry } from "../registry";
import { ApiKeyCache } from "./api-keys";
import { ConfirmationSigner } from "./confirmations";
import { learnTopicFor, retryAfterMs } from "./errors";
import { RETRY_BUDGET_MS, sendRequest, TransportError, type ExecutorContext } from "./executor";
import { skills } from "../generated/skills";

/** A clock whose sleeps return at once and move time forward. */
function fakeClock() {
  let now = 1_000_000;
  const waits: number[] = [];
  return {
    waits,
    clock: {
      now: () => now,
      sleep: async (ms: number) => {
        waits.push(ms);
        now += ms;
      },
    },
  };
}

type Step = () => Response | Error;

function context(steps: Step[]) {
  const { clock, waits } = fakeClock();
  let calls = 0;
  const ctx = {
    controlBaseUrl: "https://control.knock.test",
    apiBaseUrl: "https://api.knock.test",
    mapiHeaders: async () => ({}),
    clientHeaders: {},
    apiKeys: {} as ApiKeyCache,
    confirmations: {} as ConfirmationSigner,
    clock,
  } satisfies ExecutorContext;
  const fetchFn = async () => {
    const step = steps[Math.min(calls++, steps.length - 1)]();
    if (step instanceof Error) throw step;
    return step;
  };
  return { ctx, waits, fetchFn, calls: () => calls };
}

async function send(steps: Step[], method = "GET", headers?: Record<string, string>) {
  const { ctx, waits, fetchFn, calls } = context(steps);
  const original = globalThis.fetch;
  globalThis.fetch = fetchFn as typeof fetch;
  try {
    const response = await sendRequest(ctx, {
      api: "mapi",
      method,
      url: "/v1/workflows",
      ...(headers ? { headers } : {}),
    });
    return { response, waits, calls: calls() };
  } catch (error) {
    return { error, waits, calls: calls() };
  } finally {
    globalThis.fetch = original;
  }
}

const tooMany = (retryAfter?: string) => () =>
  new Response("slow down", {
    status: 429,
    headers: retryAfter === undefined ? {} : { "Retry-After": retryAfter },
  });
const ok = () => () => Response.json({ ok: true });
const lost = (message: string) => () => new TypeError(message);

describe("sendRequest retries", () => {
  it("waits as long as Retry-After says, then retries a 429", async () => {
    const { response, waits, calls } = await send([tooMany("2"), ok()], "PUT");
    expect(response?.status).toBe(200);
    expect(waits).toEqual([2_000]);
    expect(calls).toBe(2);
  });

  it("returns the 429 when Retry-After is longer than the budget", async () => {
    const { response, waits } = await send([tooMany(String(RETRY_BUDGET_MS / 1000 + 1)), ok()]);
    expect(response?.status).toBe(429);
    expect(waits).toEqual([]);
  });

  it("backs off without Retry-After and stops after four attempts", async () => {
    const { response, waits, calls } = await send([tooMany()]);
    expect(response?.status).toBe(429);
    expect(waits).toEqual([500, 1_000, 2_000]);
    expect(calls).toBe(4);
  });

  it("retries a GET that got no response", async () => {
    const gone = lost("Network connection lost");
    const { response, waits, calls } = await send([gone, gone, ok()]);
    expect(response?.status).toBe(200);
    expect(waits).toEqual([500, 1_000]);
    expect(calls).toBe(3);
  });

  it("gives up on a GET after four attempts with a TransportError", async () => {
    const { error, calls } = await send([lost("fetch failed")]);
    expect(error).toBeInstanceOf(TransportError);
    expect((error as TransportError).attempts).toBe(4);
    expect((error as TransportError).method).toBe("GET");
    expect(calls).toBe(4);
  });

  it("never retries a write that got no response", async () => {
    const { error, calls } = await send([lost("fetch failed"), ok()], "POST");
    expect(error).toBeInstanceOf(TransportError);
    expect((error as TransportError).attempts).toBe(1);
    expect(calls).toBe(1);
  });

  it("retries a write that got no response when it carries an Idempotency-Key", async () => {
    const { response, calls } = await send([lost("fetch failed"), ok()], "POST", {
      "Idempotency-Key": "run-1",
    });
    expect(response?.status).toBe(200);
    expect(calls).toBe(2);
  });
});

describe("sendRequest key exchange", () => {
  it("retries a write whose API key exchange got no response, since nothing was sent", async () => {
    const { clock, waits } = fakeClock();
    let exchanges = 0;
    const apiKeys = {
      get: async () => {
        if (++exchanges < 3) throw new TypeError("fetch failed");
        return "sk_test";
      },
      forget: () => {},
    } as unknown as ApiKeyCache;
    const ctx = {
      controlBaseUrl: "https://control.knock.test",
      apiBaseUrl: "https://api.knock.test",
      mapiHeaders: async () => ({}),
      clientHeaders: {},
      apiKeys,
      confirmations: {} as ConfirmationSigner,
      clock,
    } satisfies ExecutorContext;
    const original = globalThis.fetch;
    globalThis.fetch = (async () => Response.json({ ok: true })) as typeof fetch;
    try {
      const response = await sendRequest(ctx, { api: "api", method: "POST", url: "/v1/notify" });
      expect(response.status).toBe(200);
      expect(waits).toEqual([500, 1_000]);
    } finally {
      globalThis.fetch = original;
    }
  });

  it("marks a key exchange that never answered as unsent", async () => {
    const apiKeys = {
      get: async () => {
        throw new TypeError("fetch failed");
      },
    } as unknown as ApiKeyCache;
    const ctx = {
      controlBaseUrl: "https://control.knock.test",
      apiBaseUrl: "https://api.knock.test",
      mapiHeaders: async () => ({}),
      clientHeaders: {},
      apiKeys,
      confirmations: {} as ConfirmationSigner,
      clock: fakeClock().clock,
    } satisfies ExecutorContext;
    const error = await sendRequest(ctx, { api: "api", method: "POST", url: "/v1/notify" }).catch(
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(TransportError);
    expect((error as TransportError).unsent).toBe(true);
    expect((error as TransportError).attempts).toBe(4);
  });
});

describe("retryAfterMs", () => {
  it("reads seconds and HTTP dates", () => {
    const now = Date.parse("2026-11-22T10:00:00Z");
    expect(retryAfterMs("3", now)).toBe(3_000);
    expect(retryAfterMs("0.5", now)).toBe(500);
    expect(retryAfterMs("Sun, 22 Nov 2026 10:00:04 GMT", now)).toBe(4_000);
    expect(retryAfterMs("Sun, 22 Nov 2026 09:00:00 GMT", now)).toBe(0);
    expect(retryAfterMs("soon", now)).toBeUndefined();
    expect(retryAfterMs(null, now)).toBeUndefined();
  });
});

describe("learnTopicFor", () => {
  it("only names topics that exist", () => {
    const topics = new Set(skills.map((skill) => skill.name));
    for (const tool of getRegistry().tools) {
      const topic = learnTopicFor(tool);
      if (topic) expect(topics, `${tool.name} → ${topic}`).toContain(topic);
    }
  });

  it("maps resources to topics", () => {
    const byName = getRegistry().byName;
    expect(learnTopicFor(byName.get("upsert_workflow")!)).toBe("workflows");
    expect(learnTopicFor(byName.get("upsert_email_layout")!)).toBe("email-layouts");
    expect(learnTopicFor(byName.get("update_user_preference_set")!)).toBe("preferences");
    expect(learnTopicFor(byName.get("identify_user")!)).toBe("recipients");
  });
});
