import * as jose from "jose";

import { siteFromKnockAccessToken, type KnockSiteId } from "./knock-sites";

/**
 * Verifies access tokens that AuthKit (signin.knock.app) issues to MCP clients
 * for this server. AuthKit is the authorization server for every Knock site;
 * this worker is only a resource server (RFC 9728).
 */
export interface AuthKitTokenIdentity {
  userId: string;
  email?: string;
  /** The MCP client the token was issued to (Claude, Cursor, …). */
  clientId: string;
  site: KnockSiteId;
}

type JwksResolver = ReturnType<typeof jose.createRemoteJWKSet>;

// One resolver per issuer per isolate, so its key cache survives between requests.
const jwksByIssuer = new Map<string, JwksResolver>();

export function authKitIssuer(authUrl: string): string {
  return authUrl.replace(/\/$/, "");
}

function jwksFor(issuer: string): JwksResolver {
  let jwks = jwksByIssuer.get(issuer);
  if (!jwks) {
    jwks = jose.createRemoteJWKSet(new URL(`${issuer}/oauth2/jwks`));
    jwksByIssuer.set(issuer, jwks);
  }
  return jwks;
}

/**
 * Returns the identity in a valid token issued by AuthKit for `resource`, or
 * null for anything else: a bad signature, another issuer or audience, an
 * expired token, or a token whose account names a site this worker doesn't know.
 */
export async function verifyAuthKitToken(
  token: string,
  options: { authUrl: string; resource: string; jwks?: jose.JWTVerifyGetKey },
): Promise<AuthKitTokenIdentity | null> {
  const issuer = authKitIssuer(options.authUrl);
  let payload: jose.JWTPayload;
  try {
    ({ payload } = await jose.jwtVerify(token, options.jwks ?? jwksFor(issuer), {
      issuer,
      audience: options.resource,
      algorithms: ["RS256"],
    }));
  } catch {
    return null;
  }

  const site = siteFromKnockAccessToken(token);
  const clientId = stringClaim(payload.client_id) ?? stringClaim(payload.azp);
  if (!payload.sub || !site || !clientId) return null;

  return {
    userId: payload.sub,
    clientId,
    site,
    ...(stringClaim(payload.email) ? { email: payload.email as string } : {}),
  };
}

const stringClaim = (value: unknown): string | undefined =>
  typeof value === "string" && value !== "" ? value : undefined;
