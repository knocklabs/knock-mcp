import { AGENT_GROUP_KEY, CODE_MODE_MAPI_GROUP_KEY } from "./tool-groups";
import type { MapiAccessMode } from "./types";

/**
 * What a person allowed an MCP client on AuthKit's consent screen. Control
 * enforces it on every Management API call; the worker only hides the tools
 * that would be refused.
 */
export interface ConsentGrant {
  access: "read_write" | "read_only";
}

export const FULL_GRANT: ConsentGrant = { access: "read_write" };

const ACCESS_CLAIM = "urn:knock:access";

export type NarrowedToolSelection = {
  selectedGroups: string[];
  mapiAccessMode?: MapiAccessMode;
  readOnlyTools?: boolean;
};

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

/**
 * Narrows a session's tools to its grant. Read-only sessions keep only read
 * tools (see buildMcpServer) and lose the Knock agent, which control refuses
 * until it can enforce a grant.
 */
export function narrowToolSelection(
  selection: { selectedGroups: string[]; mapiAccessMode?: MapiAccessMode },
  grant: ConsentGrant,
): NarrowedToolSelection {
  if (!isLimitedGrant(grant)) return selection;

  const selectedGroups = selection.selectedGroups.filter((key) => key !== AGENT_GROUP_KEY);
  const mapiAccessMode = selectedGroups.includes(CODE_MODE_MAPI_GROUP_KEY)
    ? "read"
    : selection.mapiAccessMode;

  return {
    selectedGroups: selectedGroups.length > 0 ? selectedGroups : ["documentation"],
    ...(mapiAccessMode ? { mapiAccessMode } : {}),
    readOnlyTools: true,
  };
}
