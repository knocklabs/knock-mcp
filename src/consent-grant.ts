import { AGENT_GROUP_KEY, CODE_MODE_MAPI_GROUP_KEY } from "./tool-groups";
import type { MapiAccessMode } from "./types";

/**
 * What a person allowed an MCP client on AuthKit's consent screen. Control
 * enforces it on every Management API call; the worker only hides the tools
 * that would be refused.
 */
export interface ConsentGrant {
  access: "read_write" | "read_only";
  environments: "all" | "production";
}

export const FULL_GRANT: ConsentGrant = { access: "read_write", environments: "all" };

const ACCESS_CLAIM = "urn:knock:access";
const ENVIRONMENTS_CLAIM = "urn:knock:environments";

/** Legacy groups whose tools work in development by default, which a production-only grant refuses. */
const DEVELOPMENT_GROUP_KEYS = new Set(["manage-resources", "commits"]);

export type NarrowedToolSelection = {
  selectedGroups: string[];
  mapiAccessMode?: MapiAccessMode;
  readOnlyTools?: boolean;
  productionOnly?: boolean;
};

/**
 * Reads the grant from token claims the way control does: a missing claim
 * keeps full access, and an unknown value is the narrowest choice.
 */
export function grantFromClaims(claims: Record<string, unknown>): ConsentGrant {
  return {
    access: parse(claims[ACCESS_CLAIM], ["read_write", "read_only"], "read_write", "read_only"),
    environments: parse(claims[ENVIRONMENTS_CLAIM], ["all", "production"], "all", "production"),
  };
}

export function isLimitedGrant(grant: ConsentGrant): boolean {
  return grant.access !== FULL_GRANT.access || grant.environments !== FULL_GRANT.environments;
}

/**
 * Narrows a session's tools to its grant. Read-only sessions keep only read
 * tools (see buildMcpServer). Production-only sessions lose the legacy tools
 * that work in development. Any limited session loses the Knock agent, which
 * control refuses until it can enforce a grant.
 */
export function narrowToolSelection(
  selection: { selectedGroups: string[]; mapiAccessMode?: MapiAccessMode },
  grant: ConsentGrant,
): NarrowedToolSelection {
  if (!isLimitedGrant(grant)) return selection;

  const readOnly = grant.access === "read_only";
  const productionOnly = grant.environments === "production";
  const selectedGroups = selection.selectedGroups.filter(
    (key) => key !== AGENT_GROUP_KEY && !(productionOnly && DEVELOPMENT_GROUP_KEYS.has(key)),
  );
  const mapiAccessMode =
    readOnly && selectedGroups.includes(CODE_MODE_MAPI_GROUP_KEY)
      ? "read"
      : selection.mapiAccessMode;

  return {
    selectedGroups: selectedGroups.length > 0 ? selectedGroups : ["documentation"],
    ...(mapiAccessMode ? { mapiAccessMode } : {}),
    ...(readOnly ? { readOnlyTools: true } : {}),
    ...(productionOnly ? { productionOnly: true } : {}),
  };
}

function parse<T extends string>(value: unknown, known: T[], fallback: T, narrowest: T): T {
  if (value === undefined || value === null) return fallback;
  return known.includes(value as T) ? (value as T) : narrowest;
}
