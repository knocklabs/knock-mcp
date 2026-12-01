import * as jose from "jose";

import { siteFromKnockAccessToken, type KnockSiteId } from "./knock-sites";
import { grantFromClaims, type ConsentGrant } from "./consent-grant";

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
  /** What the person allowed this client on AuthKit's consent screen. */
  grant: ConsentGrant;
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

/** A valid token that names no Knock account on a site this worker serves. */
export class NoKnockAccountError extends Error {
  constructor() {
    super(
      "This sign-in has no Knock account this server can use. Sign in again and pick an account.",
    );
    this.name = "NoKnockAccountError";
  }
}

// Failures that mean the token itself is bad. Anything else, such as a JWKS
// fetch that times out, is an outage and must not send the user to sign in.
const INVALID_TOKEN_ERRORS = [
  jose.errors.JWTExpired,
  jose.errors.JWTClaimValidationFailed,
  jose.errors.JWTInvalid,
  jose.errors.JWSInvalid,
  jose.errors.JWSSignatureVerificationFailed,
  jose.errors.JWKSNoMatchingKey,
  jose.errors.JWKSMultipleMatchingKeys,
  jose.errors.JOSEAlgNotAllowed,
  jose.errors.JOSENotSupported,
];

/**
 * Returns the identity in a valid token issued by AuthKit for `resource`, or
 * null when the token is bad: a bad signature, another issuer or audience, or
 * an expired token. Throws NoKnockAccountError for a valid token without a
 * usable account, and rethrows failures to fetch AuthKit's keys.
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
  } catch (error) {
    if (INVALID_TOKEN_ERRORS.some((type) => error instanceof type)) return null;
    throw error;
  }

  const clientId = stringClaim(payload.client_id) ?? stringClaim(payload.azp);
  if (!payload.sub || !clientId) return null;

  const site = siteFromKnockAccessToken(token);
  if (!site) throw new NoKnockAccountError();

  // Outside us1, AuthKit only holds a placeholder email (<user id>@<control host>), never the person's.
  const email = site === "us1" ? stringClaim(payload.email) : undefined;

  return {
    userId: payload.sub,
    clientId,
    site,
    grant: grantFromClaims(payload),
    ...(email ? { email } : {}),
  };
}

const stringClaim = (value: unknown): string | undefined =>
  typeof value === "string" && value !== "" ? value : undefined;
