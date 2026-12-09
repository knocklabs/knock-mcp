import { describe, expect, it } from "vitest";

import { mayBacktrack } from "./exec";

describe("mayBacktrack", () => {
  it("flags patterns that can backtrack catastrophically", () => {
    for (const pattern of [
      "(a|aa)+$",
      "(\\w+\\s?)+$",
      "(a+)*",
      "(x*){2,}",
      "((ab)c)+",
      "(a)\\1",
      // Counted repeats of a group that backtracks.
      "(.*a){10}b",
      "(a|b){3,5}c",
      // Open-ended quantifiers in a row.
      ".*.*.*b",
      "a+.+b*c{2,}",
    ]) {
      expect(mayBacktrack(pattern), pattern).toBe(true);
    }
  });

  it("lets ordinary search patterns through", () => {
    for (const pattern of [
      "^list_",
      "workflow|broadcast",
      "(get|list)_users?",
      "^(upsert|delete)_",
      "a+b*",
      "^get_.*_preference",
      "[*+]{2}",
      "\\*\\+\\*",
    ]) {
      expect(mayBacktrack(pattern), pattern).toBe(false);
    }
  });
});
