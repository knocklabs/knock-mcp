/**
 * Knock runs in several sites (regions), each with its own control plane.
 * OAuth for every site goes through the one AuthKit behind signin.knock.app,
 * so the AuthKit token's `urn:knock:account` claim says which site owns the
 * account: a bare account id on us1, `<site>:<account id>` elsewhere.
 */
import * as jose from "jose";

export const KNOCK_SITE_IDS = ["us1", "eu1"] as const;

export type KnockSiteId = (typeof KNOCK_SITE_IDS)[number];

export const DEFAULT_KNOCK_SITE: KnockSiteId = "us1";

const ACCOUNT_CLAIM = "urn:knock:account";

export function isKnockSiteId(value: unknown): value is KnockSiteId {
  return typeof value === "string" && (KNOCK_SITE_IDS as readonly string[]).includes(value);
}

/**
 * Site named by an AuthKit access token. Returns undefined when the token is
 * not a JWT, has no account claim, or names a site this worker doesn't know.
 */
export function siteFromKnockAccessToken(accessToken: string): KnockSiteId | undefined {
  let claim: unknown;
  try {
    claim = jose.decodeJwt(accessToken)[ACCOUNT_CLAIM];
  } catch {
    return undefined;
  }
  if (typeof claim !== "string" || claim === "") return undefined;

  const separator = claim.indexOf(":");
  if (separator === -1) return DEFAULT_KNOCK_SITE;

  const site = claim.slice(0, separator);
  return isKnockSiteId(site) ? site : undefined;
}

export type ServedSitesEnv = {
  /** Comma-separated sites this deployment serves itself, e.g. `us1`. Unset serves every site. */
  KNOCK_SERVED_SITES?: string;
  /** Set only by local dev, which serves every site from one `wrangler dev`. */
  DEV_ORIGIN?: string;
};

/**
 * Sites whose accounts this deployment serves itself, rather than forwarding
 * them on. Throws on a site it doesn't know, since quietly serving every site
 * would cache another region's accounts here.
 */
export function servedSites(env: ServedSitesEnv): KnockSiteId[] {
  if (env.DEV_ORIGIN) return [...KNOCK_SITE_IDS];
  const listed = (env.KNOCK_SERVED_SITES ?? "")
    .split(",")
    .map((site) => site.trim())
    .filter((site) => site !== "");
  if (listed.length === 0) return [...KNOCK_SITE_IDS];
  const unknown = listed.filter((site) => !isKnockSiteId(site));
  if (unknown.length > 0) {
    throw new Error(`KNOCK_SERVED_SITES names unknown sites: ${unknown.join(", ")}`);
  }
  return listed.filter(isKnockSiteId);
}

/** Whether this deployment leaves some sites to other deployments. */
export function servesSomeSitesOnly(env: ServedSitesEnv): boolean {
  return servedSites(env).length < KNOCK_SITE_IDS.length;
}
