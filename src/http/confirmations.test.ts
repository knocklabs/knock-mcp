import { describe, expect, it } from "vitest";

import { CONFIRMATION_TTL_MS, ConfirmationStore, argsDigest } from "./confirmations";

describe("ConfirmationStore", () => {
  it("accepts a token once, for the same tool and arguments", () => {
    const store = new ConfirmationStore();
    const token = store.issue("send_broadcast", {
      broadcast_key: "sale",
      environment: "production",
    });

    // Key order doesn't matter; the token itself is excluded from the comparison.
    const args = { environment: "production", broadcast_key: "sale", confirmation_token: token };
    expect(store.consume("send_broadcast", args)).toBeNull();
    expect(store.consume("send_broadcast", args)).toMatch(/already used or expired/);
  });

  it("refuses a missing token, another tool's token, changed arguments and expired tokens", () => {
    let now = 0;
    const store = new ConfirmationStore(() => now);

    expect(store.consume("delete_user", { user_id: "u1" })).toMatch(/call delete_user_prepare/i);

    const other = store.issue("delete_tenant", { id: "t1" });
    expect(store.consume("delete_user", { user_id: "u1", confirmation_token: other })).toMatch(
      /issued for delete_tenant/,
    );

    const token = store.issue("delete_user", { user_id: "u1" });
    expect(store.consume("delete_user", { user_id: "u2", confirmation_token: token })).toMatch(
      /arguments differ/,
    );

    now += CONFIRMATION_TTL_MS;
    expect(store.consume("delete_user", { user_id: "u1", confirmation_token: token })).toMatch(
      /expired/,
    );
  });

  it("digests nested arguments independently of key order", () => {
    expect(argsDigest({ a: { y: 1, x: [2, { q: 1, p: 2 }] } })).toBe(
      argsDigest({ a: { x: [2, { p: 2, q: 1 }], y: 1 } }),
    );
  });
});
