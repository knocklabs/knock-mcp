import { describe, expect, it } from "vitest";

import { ISOLATE_CACHE_TTL_MS, IsolateCache } from "./isolate-cache";

describe("IsolateCache", () => {
  it("expires values, and drops the oldest when it's full", () => {
    let now = 0;
    const cache = new IsolateCache<number>(() => now);
    cache.set("a", 1);
    now = ISOLATE_CACHE_TTL_MS - 1;
    expect(cache.get("a")).toBe(1);
    now = ISOLATE_CACHE_TTL_MS;
    expect(cache.get("a")).toBeUndefined();

    for (let i = 0; i < 500; i++) cache.set(`k${i}`, i);
    cache.set("k0", 0);
    cache.set("one more", 1);
    expect(cache.get("k0")).toBe(0);
    expect(cache.get("k1")).toBeUndefined();
    expect(cache.get("k2")).toBe(2);
  });
});
