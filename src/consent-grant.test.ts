import { describe, expect, it } from "vitest";

import { FULL_GRANT, grantFromClaims, isLimitedGrant } from "./consent-grant";

describe("grantFromClaims", () => {
  it("keeps full access without claims, and reads unknown values as the narrowest", () => {
    expect(grantFromClaims({})).toEqual(FULL_GRANT);
    expect(grantFromClaims({ "urn:knock:access": "read_only" })).toEqual({ access: "read_only" });
    expect(grantFromClaims({ "urn:knock:access": "admin" })).toEqual({ access: "read_only" });
  });
});

describe("isLimitedGrant", () => {
  it("is limited for anything but read_write", () => {
    expect(isLimitedGrant(FULL_GRANT)).toBe(false);
    expect(isLimitedGrant({ access: "read_only" })).toBe(true);
  });
});
