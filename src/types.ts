import type { KnockClientApplicationInfo } from "./knock-client-user-agent";
import type { KnockSiteId } from "./knock-sites";
import type { UrlConfig } from "./session-config";

export type { KnockClientApplicationInfo };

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
  /** Knock account id from the AuthKit token's urn:knock:account claim (OAuth sessions). */
  accountId?: string;
  email?: string;
  /** Tool settings parsed from the MCP URL or headers on each request (src/session-config.ts). */
  mcpConfig?: UrlConfig;
  /**
   * The consent grant is read-only: tools that change data are hidden, whatever
   * the URL asks for, and control runs the Knock agent in Ask mode.
   */
  readOnlyTools?: boolean;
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
