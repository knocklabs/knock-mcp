import type { KnockClientApplicationInfo } from "./knock-client-user-agent";
import type { UrlConfig } from "./session-config";

export type { KnockClientApplicationInfo };

/** v1 consent-screen access mode, still read from v1 grants. */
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
  /** v1 grants only: tool groups chosen on the old consent screen. v2 grants never set it. */
  selectedGroups?: string[];
  /** v1 grants only: Read/Manage choice for code mode. */
  mapiAccessMode?: MapiAccessMode;
  /** Tool settings parsed from the MCP URL or headers on each request (src/session-config.ts). */
  mcpConfig?: UrlConfig;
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
