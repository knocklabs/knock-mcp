import { describe, expect, it } from "vitest";

import { FULL_GRANT, grantFromClaims, narrowToolSelection } from "./consent-grant";

describe("grantFromClaims", () => {
  it("keeps full access without claims, and reads unknown values as the narrowest", () => {
    expect(grantFromClaims({})).toEqual(FULL_GRANT);
    expect(grantFromClaims({ "urn:knock:access": "read_only" })).toEqual({ access: "read_only" });
    expect(grantFromClaims({ "urn:knock:access": "admin" })).toEqual({ access: "read_only" });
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

  it("keeps read tools and drops the agent for a read-only grant", () => {
    expect(narrowToolSelection(selection, { access: "read_only" })).toEqual({
      selectedGroups: ["code-mode-mapi", "debug", "manage-data"],
      mapiAccessMode: "read",
      readOnlyTools: true,
    });
  });

  it("makes code mode read-only even when the selection names no mode", () => {
    expect(
      narrowToolSelection({ selectedGroups: ["code-mode-mapi"] }, { access: "read_only" }),
    ).toMatchObject({ mapiAccessMode: "read" });
  });

  it("keeps documentation when nothing else is left", () => {
    expect(
      narrowToolSelection({ selectedGroups: ["knock-agent"] }, { access: "read_only" }),
    ).toEqual({ selectedGroups: ["documentation"], readOnlyTools: true });
  });
});
