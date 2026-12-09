import * as Sentry from "@sentry/cloudflare";

import { getControlCredential, type ControlCredentialEnv } from "./control-credential";
import type { KnockSiteId } from "./knock-sites";
import { sha256Hex } from "./sha256";
import type { KnockClientApplicationInfo, Props } from "./types";

export const MISSING_SESSION_CREDENTIALS =
  "MCP session missing Knock credentials; please re-authenticate.";

/**
 * Operational credential model for an MCP session.
 * `Props` is what the OAuth provider hands each request; this is what call sites should switch on.
 */
export type SessionAuth =
  | { kind: "oauth"; subjectToken: string }
  | { kind: "service_token"; serviceToken: string };

export type SessionCredentialFields = Partial<
  Pick<Props, "serviceToken" | "subjectToken" | "site" | "clientId" | "userId" | "accountId">
>;

export function sessionAuthFromProps(
  props: SessionCredentialFields | null | undefined,
): SessionAuth | null {
  if (props?.serviceToken) {
    return { kind: "service_token", serviceToken: props.serviceToken };
  }
  if (props?.subjectToken) {
    return { kind: "oauth", subjectToken: props.subjectToken };
  }
  return null;
}

export function requireSessionAuth(props: SessionCredentialFields | null | undefined): SessionAuth {
  const auth = sessionAuthFromProps(props);
  if (!auth) {
    throw new Error(MISSING_SESSION_CREDENTIALS);
  }
  return auth;
}

/**
 * Build MCP session props for a verified AuthKit access token. Tool settings
 * come from the MCP URL; a read-only consent grant only narrows them.
 */
export function buildOauthProps(input: {
  subjectToken: string;
  clientId: string;
  site: KnockSiteId;
  accountId?: string;
  userId?: string;
  email?: string;
  readOnlyTools?: boolean;
  clientApplication?: KnockClientApplicationInfo;
}): Props {
  return {
    authKind: "oauth",
    subjectToken: input.subjectToken,
    clientId: input.clientId,
    site: input.site,
    ...(input.accountId !== undefined ? { accountId: input.accountId } : {}),
    ...(input.userId !== undefined ? { userId: input.userId } : {}),
    ...(input.email !== undefined ? { email: input.email } : {}),
    ...(input.readOnlyTools ? { readOnlyTools: true } : {}),
    ...(input.clientApplication ? { clientApplication: input.clientApplication } : {}),
  };
}

/** Resolve the Knock Management API bearer token for this MCP session. */
export async function resolveKnockAccessToken(
  env: ControlCredentialEnv,
  props: SessionCredentialFields,
): Promise<string> {
  const auth = requireSessionAuth(props);
  return auth.kind === "service_token"
    ? auth.serviceToken
    : getControlCredential(env, {
        subjectToken: auth.subjectToken,
        site: props.site,
        clientId: props.clientId ?? "",
      });
}

/**
 * Who a confirmation token is bound to. It only goes into an HMAC, so the
 * credential itself never leaves the server. An OAuth caller is the person,
 * MCP client and Knock account at a site rather than their access token, so a confirmation still
 * works after the client refreshes its token.
 */
export function confirmationCaller(props: SessionCredentialFields): string {
  const auth = requireSessionAuth(props);
  if (auth.kind === "service_token") return `service_token:${auth.serviceToken}`;
  // One person can sign the same client into two accounts, so the account is part of who's asking.
  if (!props.userId || !props.accountId) return `oauth_token:${auth.subjectToken}`;
  return `oauth:${props.site ?? "us1"}:${props.accountId}:${props.clientId ?? ""}:${props.userId}`;
}

/**
 * Names the request's credential in caches that outlast it, without holding
 * the credential itself. OAuth sessions are keyed by their access token, so a
 * value fetched under one consent grant is never served under another.
 */
export function credentialKey(props: SessionCredentialFields): Promise<string> {
  const auth = requireSessionAuth(props);
  return sha256Hex(
    auth.kind === "service_token"
      ? `service_token:${auth.serviceToken}`
      : `oauth_token:${auth.subjectToken}`,
  );
}

/** Tag the current Sentry scope from persisted session props. */
export function applySessionSentryContext(props: Props): void {
  Sentry.setUser({ id: props.userId ?? props.accountSlug, email: props.email });
  Sentry.setTag("knock.client_id", props.clientId);
  Sentry.setTag("knock.auth_kind", sessionAuthFromProps(props)?.kind ?? "oauth");
  if (props.accountSlug) Sentry.setTag("knock.account_slug", props.accountSlug);
  Sentry.setTag("knock.site", props.site ?? "us1");
}
