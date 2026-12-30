/**
 * What a person allowed an MCP client on AuthKit's consent screen. Control
 * enforces it on every Management API call; the worker only hides the tools
 * that would be refused (see resolveSessionConfig).
 */
export interface ConsentGrant {
  access: "read_write" | "read_only";
}

export const FULL_GRANT: ConsentGrant = { access: "read_write" };

const ACCESS_CLAIM = "urn:knock:access";

/**
 * Reads the grant from token claims the way control does: a missing claim
 * keeps full access, and an unknown value is the narrowest choice.
 */
export function grantFromClaims(claims: Record<string, unknown>): ConsentGrant {
  const value = claims[ACCESS_CLAIM];
  if (value === undefined || value === null) return FULL_GRANT;
  return { access: value === "read_write" ? "read_write" : "read_only" };
}

export function isLimitedGrant(grant: ConsentGrant): boolean {
  return grant.access !== FULL_GRANT.access;
}
