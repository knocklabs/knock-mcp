import { describe, expect, it } from "vitest";

import { FULL_GRANT, grantFromClaims, narrowToolSelection } from "./consent-grant";

describe("grantFromClaims", () => {
  it("keeps full access without claims, and reads unknown values as the narrowest", () => {
    expect(grantFromClaims({})).toEqual(FULL_GRANT);
    expect(
      grantFromClaims({ "urn:knock:access": "admin", "urn:knock:environments": "staging" }),
    ).toEqual({ access: "read_only", environments: "production" });
  });
});

describe("narrowToolSelection", () => {
  const selection = {
    selectedGroups: ["code-mode-mapi", "knock-agent", "debug", "manage-data"],
    mapiAccessMode: "read_write" as const,
  };

  it("leaves a full grant alone", () => {
    expect(narrowToolSelection(selection, FULL_GRANT)).toBe(selection);
  });

  it("drops write tools and the agent for a read-only grant", () => {
    expect(narrowToolSelection(selection, { access: "read_only", environments: "all" })).toEqual({
      selectedGroups: ["code-mode-mapi", "debug"],
      mapiAccessMode: "read",
    });
  });

  it("drops only the agent for a production-only grant", () => {
    expect(
      narrowToolSelection(selection, { access: "read_write", environments: "production" }),
    ).toEqual({
      selectedGroups: ["code-mode-mapi", "debug", "manage-data"],
      mapiAccessMode: "read_write",
    });
  });

  it("keeps documentation when nothing else is left", () => {
    expect(
      narrowToolSelection(
        { selectedGroups: ["knock-agent"] },
        { access: "read_only", environments: "all" },
      ),
    ).toEqual({ selectedGroups: ["documentation"] });
  });
});
