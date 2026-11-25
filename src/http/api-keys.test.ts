import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiKeyCache, ApiKeyExchangeError } from "./api-keys";
import { IsolateCache } from "./isolate-cache";

afterEach(() => {
  vi.unstubAllGlobals();
});

function cache() {
  return new ApiKeyCache({
    controlBaseUrl: "https://control.knock.test",
    mapiHeaders: async () => ({ Authorization: "Bearer knock_st_test" }),
  });
}

describe("ApiKeyCache", () => {
  it("raises ApiKeyExchangeError when the exchange fails or returns no key", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 403 })),
    );
    await expect(cache().get("production")).rejects.toThrow(ApiKeyExchangeError);

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("<html>", { status: 200 })),
    );
    await expect(cache().get(undefined)).rejects.toThrow(/returned no key/);
  });

  it("doesn't let a failed exchange evict a newer one started after forget()", async () => {
    let rejectFirst!: (error: Error) => void;
    const responses = [
      new Promise<Response>((_, reject) => (rejectFirst = reject)),
      Promise.resolve(Response.json({ api_key: "sk_2" })),
    ];
    const fetchMock = vi.fn(() => responses.shift()!);
    vi.stubGlobal("fetch", fetchMock);

    const keys = cache();
    const first = keys.get(undefined);
    await keys.forget(undefined);
    const second = keys.get(undefined);
    rejectFirst(new Error("network"));
    await expect(first).rejects.toThrow("network");
    await expect(second).resolves.toBe("sk_2");

    await expect(keys.get(undefined)).resolves.toBe("sk_2");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  describe("between requests", () => {
    function setUp() {
      let keys = 0;
      const fetchMock = vi.fn(async () => Response.json({ api_key: `sk_${++keys}` }));
      vi.stubGlobal("fetch", fetchMock);
      const shared = new IsolateCache<string>();
      const request = (credential: string) =>
        new ApiKeyCache({
          controlBaseUrl: "https://control.knock.test",
          mapiHeaders: async () => ({ Authorization: `Bearer ${credential}` }),
          shared: { cache: shared, credentialKey: async () => credential },
        });
      return { request, fetchMock };
    }

    it("reuses a key for the same credential and environment only", async () => {
      const { request, fetchMock } = setUp();
      expect(await request("a").get("production")).toBe("sk_1");
      expect(await request("a").get("production")).toBe("sk_1");
      expect(await request("b").get("production")).toBe("sk_2");
      expect(await request("a").get("staging")).toBe("sk_3");
      expect(await request("a").get(undefined)).toBe("sk_4");
      expect(fetchMock).toHaveBeenCalledTimes(4);
    });

    it("exchanges again after a key is rejected, and never keeps a failure", async () => {
      const { request, fetchMock } = setUp();
      const first = request("a");
      await first.get("production");
      await first.forget("production");
      expect(await first.get("production")).toBe("sk_2");
      expect(await request("a").get("production")).toBe("sk_2");

      fetchMock.mockImplementationOnce(async () => new Response("no", { status: 403 }));
      await expect(request("b").get("production")).rejects.toThrow(ApiKeyExchangeError);
      expect(await request("b").get("production")).toBe("sk_3");
    });
  });
});
