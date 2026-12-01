import type { KnockClientApplicationInfo } from "./knock-client-user-agent";
import type { KnockSiteId } from "./knock-sites";

export type { KnockClientApplicationInfo };

/** Management API access chosen for code mode. */
export type MapiAccessMode = "read" | "read_write";

export type AuthKind = "oauth" | "service_token";

/**
 * Built for each MCP request from its bearer token: an AuthKit access token or
 * a Knock service token. Nothing is persisted between requests.
 * Do not branch on `subjectToken` / `serviceToken` at call sites — use
 * `sessionAuthFromProps` / `resolveKnockAccessToken` in `session-auth.ts`.
 */
export interface Props extends Record<string, unknown> {
  /**
   * The AuthKit access token the MCP client sent. Only ever traded for a
   * control credential, never sent to control as a bearer. Absent on
   * service-token sessions.
   */
  subjectToken?: string;
  /** Knock site that owns the session's account. Omitted means us1. */
  site?: KnockSiteId;
  clientId: string;
  userId?: string;
  email?: string;
  selectedGroups?: string[];
  /** Set when Management API (code mode) is enabled; defaults to read_write for legacy sessions. */
  mapiAccessMode?: MapiAccessMode;
  /** The consent grant is read-only, so only the toolkit's read-tier tools are listed. */
  readOnlyTools?: boolean;
  /** The consent grant allows only the production environment. */
  productionOnly?: boolean;
  /** OAuth MCP client (e.g. Cursor, Claude Desktop) for partner attribution on outbound API calls. */
  clientApplication?: KnockClientApplicationInfo;
  /** How this MCP session authenticated. */
  authKind?: AuthKind;
  /**
   * Knock Management API service token (`knock_st_…`), set per request for
   * service-token sessions. Never persist this in `knock-token:` KV.
   */
  serviceToken?: string;
  /** Account slug from Management API `/v1/whoami` (service-token sessions). */
  accountSlug?: string;
  /** Account display name from Management API `/v1/whoami` (service-token sessions). */
  accountName?: string;
}
