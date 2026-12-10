import { describe, expect, it } from "vitest";

import { CONFIRMATION_TTL_MS, ConfirmationSigner, argsDigest } from "./confirmations";

const KEY = "k".repeat(32);

function signer(options: { key?: string; caller?: string; now?: () => number } = {}) {
  return new ConfirmationSigner({
    signingKey: options.key ?? KEY,
    caller: () => options.caller ?? "oauth:token-1",
    now: options.now,
  });
}

async function problem(
  target: ConfirmationSigner,
  tool: string,
  args: Record<string, unknown>,
): Promise<string | undefined> {
  const result = await target.verify(tool, args);
  return "problem" in result ? result.problem : undefined;
}

describe("ConfirmationSigner", () => {
  const args = { broadcast_key: "sale", environment: "production" };

  it("accepts a token on another instance, for the same caller, tool and arguments", async () => {
    const token = await signer().issue("send_broadcast", args, "Sends it.");

    // Key order doesn't matter; the token itself is excluded from the comparison.
    const call = { environment: "production", broadcast_key: "sale", confirmation_token: token };
    expect(await problem(signer(), "send_broadcast", call)).toBeUndefined();
  });

  it("refuses a missing or malformed token", async () => {
    expect(await problem(signer(), "delete_user", { user_id: "u1" })).toMatch(
      /call delete_user_prepare/i,
    );
    for (const confirmation_token of ["made-up", "!!!", "A".repeat(70), "A".repeat(5000)]) {
      expect(await problem(signer(), "delete_user", { user_id: "u1", confirmation_token })).toMatch(
        /isn't valid/,
      );
    }
  });

  it("refuses another tool, changed arguments, another caller and another key", async () => {
    const confirmation_token = await signer().issue("send_broadcast", args, "Sends it.");
    const call = { ...args, confirmation_token };
    expect(await problem(signer(), "delete_user", call)).toMatch(/isn't valid/);
    expect(await problem(signer(), "send_broadcast", { ...call, environment: "staging" })).toMatch(
      /isn't valid/,
    );
    expect(await problem(signer(), "send_broadcast", { ...call, send_at: "soon" })).toMatch(
      /isn't valid/,
    );
    expect(await problem(signer({ caller: "oauth:token-2" }), "send_broadcast", call)).toMatch(
      /isn't valid/,
    );
    expect(await problem(signer({ key: "x".repeat(32) }), "send_broadcast", call)).toMatch(
      /isn't valid/,
    );
  });

  it("refuses a token with any byte changed, its expiry and summary included", async () => {
    const token = await signer().issue("send_broadcast", args, "Sends it.");
    const bytes = Buffer.from(token, "base64url");
    for (let i = 0; i < bytes.length; i++) {
      const changed = Buffer.from(bytes);
      changed[i] ^= 1;
      const call = { ...args, confirmation_token: changed.toString("base64url") };
      expect(await problem(signer(), "send_broadcast", call), `byte ${i}`).toMatch(/isn't valid/);
    }
  });

  it("refuses an expired token", async () => {
    let now = 1_800_000_000_000;
    const clocked = signer({ now: () => now });
    const token = await clocked.issue("send_broadcast", args, "Sends it.");
    now += CONFIRMATION_TTL_MS - 1000;
    expect(
      await problem(clocked, "send_broadcast", { ...args, confirmation_token: token }),
    ).toBeUndefined();
    now += 1000;
    expect(
      await problem(clocked, "send_broadcast", { ...args, confirmation_token: token }),
    ).toMatch(/expired/);
  });

  it("covers the summary's text and the state it names", async () => {
    const covered = async (from: Parameters<ConfirmationSigner["issue"]>[2]) => {
      const confirmation_token = await signer().issue("send_broadcast", args, from);
      const result = await signer().verify("send_broadcast", { ...args, confirmation_token });
      if ("problem" in result) throw new Error(result.problem);
      return result.stillCovers;
    };
    const plain = await covered("Promotes 1 commit.");
    expect(await plain("Promotes 1 commit.")).toBe(true);
    expect(await plain("Promotes 2 commits.")).toBe(false);

    const withState = await covered({ text: "Promotes 1 commit.", covers: ["c1"] });
    expect(await withState({ text: "Promotes 1 commit.", covers: ["c1"] })).toBe(true);
    expect(await withState({ text: "Promotes 1 commit.", covers: ["c2"] })).toBe(false);
    expect(await withState("Promotes 1 commit.")).toBe(false);
  });

  it("won't issue or check tokens without a long enough key", async () => {
    const confirmation_token = await signer().issue("send_broadcast", args, "Sends it.");
    for (const signingKey of [undefined, "", "short"]) {
      const unset = new ConfirmationSigner({ signingKey, caller: () => "oauth:token-1" });
      await expect(unset.issue("send_broadcast", args, "Sends it.")).rejects.toThrow();
      await expect(
        unset.verify("send_broadcast", { ...args, confirmation_token }),
      ).rejects.toThrow();
    }
  });

  it("leaves out only the top-level confirmation_token", () => {
    expect(argsDigest({ a: 1, confirmation_token: "t" })).toBe(argsDigest({ a: 1 }));
    expect(argsDigest({ a: { confirmation_token: "x" } })).not.toBe(
      argsDigest({ a: { confirmation_token: "y" } }),
    );
  });

  it("digests nested arguments independently of key order", () => {
    expect(argsDigest({ a: { y: 1, x: [2, { q: 1, p: 2 }] } })).toBe(
      argsDigest({ a: { x: [2, { p: 2, q: 1 }], y: 1 } }),
    );
  });
});
