import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiKeyCache, ApiKeyExchangeError } from "./api-keys";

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
    keys.forget(undefined);
    const second = keys.get(undefined);
    rejectFirst(new Error("network"));
    await expect(first).rejects.toThrow("network");
    await expect(second).resolves.toBe("sk_2");

    await expect(keys.get(undefined)).resolves.toBe("sk_2");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
