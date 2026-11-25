import * as Sentry from "@sentry/cloudflare";

import { sha256Hex } from "./sha256";
import { getOrRefreshKnockToken } from "./token-store";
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
  Pick<Props, "serviceToken" | "subjectToken" | "site" | "clientId">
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

/** Build MCP session props after AuthKit sign-in. Tool settings come from the MCP URL, not the grant. */
export function buildOauthProps(input: {
  subjectToken: string;
  clientId: string;
  site: KnockSiteId;
  userId?: string;
  email?: string;
  clientApplication?: KnockClientApplicationInfo;
}): Props {
  return {
    authKind: "oauth",
    subjectToken: input.subjectToken,
    clientId: input.clientId,
    ...(input.userId !== undefined ? { userId: input.userId } : {}),
    ...(input.email !== undefined ? { email: input.email } : {}),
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
 * The credential confirmation tokens are bound to. It only goes into an HMAC,
 * so the service token itself never leaves the server.
 */
export function confirmationCaller(props: SessionCredentialFields): string {
  const auth = requireSessionAuth(props);
  return auth.kind === "service_token"
    ? `service_token:${auth.serviceToken}`
    : `oauth:${auth.tokenId}`;
}

/** Names the request's credential in caches that outlast it, without holding the credential itself. */
export function credentialKey(props: SessionCredentialFields): Promise<string> {
  return sha256Hex(confirmationCaller(props));
}

/** Tag the current Sentry scope from persisted session props. */
export function applySessionSentryContext(props: Props): void {
  Sentry.setUser({ id: props.userId ?? props.accountSlug, email: props.email });
  Sentry.setTag("knock.client_id", props.clientId);
  Sentry.setTag("knock.auth_kind", sessionAuthFromProps(props)?.kind ?? "oauth");
  if (props.accountSlug) Sentry.setTag("knock.account_slug", props.accountSlug);
  Sentry.setTag("knock.site", props.site ?? "us1");
}
