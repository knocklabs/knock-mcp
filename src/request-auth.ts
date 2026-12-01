import { verifyAuthKitToken } from "./authkit-token";
import { resolveClientApplication } from "./client-application";
import { narrowToolSelection } from "./consent-grant";
import { resolveKnockServiceToken } from "./service-token";
import { buildOauthProps } from "./session-auth";
import { toolSelectionFromUrl } from "./tool-selection";
import type { Props } from "./types";

/**
 * Builds the session props for an MCP request from its bearer token: a Knock
 * service token, or an access token AuthKit issued for this resource. Returns
 * null when the request has no usable bearer, so the caller answers 401 and
 * the client signs in through AuthKit. Throws when the token can't be checked
 * (an AuthKit outage) or names no usable Knock account.
 */
export async function authenticateMcpRequest(
  request: Request,
  env: Env,
  resource: string,
): Promise<Props | null> {
  const token = bearerToken(request);
  if (!token) return null;

  const serviceToken = await resolveKnockServiceToken(token, env);
  if (serviceToken) return serviceToken.props;

  const identity = await verifyAuthKitToken(token, { authUrl: env.KNOCK_AUTH_URL, resource });
  if (!identity) return null;

  const clientApplication = await resolveClientApplication(
    request,
    env.OAUTH_KV,
    identity.clientId,
  );
  return buildOauthProps({
    subjectToken: token,
    clientId: identity.clientId,
    site: identity.site,
    userId: identity.userId,
    email: identity.email,
    clientApplication,
    ...narrowToolSelection(toolSelectionFromUrl(new URL(request.url)), identity.grant),
  });
}

export function bearerToken(request: Request): string | null {
  const header = request.headers.get("Authorization");
  const match = header?.match(/^Bearer\s+(\S+)$/i);
  return match ? match[1] : null;
}
