/**
 * Knock runs in several sites (regions), each with its own control plane.
 * OAuth for every site goes through the one AuthKit behind signin.knock.app,
 * so the AuthKit token's `urn:knock:account` claim says which site owns the
 * account: a bare account id on us1, `<site>:<account id>` elsewhere.
 */
export const KNOCK_SITE_IDS = ["us1", "eu1"] as const;

export type KnockSiteId = (typeof KNOCK_SITE_IDS)[number];

export const DEFAULT_KNOCK_SITE: KnockSiteId = "us1";

const ACCOUNT_CLAIM = "urn:knock:account";

export function isKnockSiteId(value: unknown): value is KnockSiteId {
  return typeof value === "string" && (KNOCK_SITE_IDS as readonly string[]).includes(value);
}

/**
 * Site named by the claims of a verified AuthKit access token. Returns
 * undefined when there is no account claim or it names a site this worker
 * doesn't know.
 */
export function siteFromVerifiedClaims(claims: Record<string, unknown>): KnockSiteId | undefined {
  const claim = claims[ACCOUNT_CLAIM];
  if (typeof claim !== "string" || claim === "") return undefined;

  const separator = claim.indexOf(":");
  if (separator === -1) return DEFAULT_KNOCK_SITE;

  const site = claim.slice(0, separator);
  return isKnockSiteId(site) ? site : undefined;
}

/**
 * The account named by the claims of a verified AuthKit access token, without
 * its site prefix. Undefined when there is no account claim.
 */
export function accountIdFromVerifiedClaims(claims: Record<string, unknown>): string | undefined {
  const claim = claims[ACCOUNT_CLAIM];
  if (typeof claim !== "string" || claim === "") return undefined;
  const separator = claim.indexOf(":");
  return (separator === -1 ? claim : claim.slice(separator + 1)) || undefined;
}

export type ServedSitesEnv = {
  /** Comma-separated sites this deployment serves itself, e.g. `us1`. Unset serves every site. */
  KNOCK_SERVED_SITES?: string;
  /** Set only by local dev, which serves every site from one `wrangler dev`. */
  DEV_ORIGIN?: string;
};

/**
 * Sites whose accounts this deployment serves itself, rather than forwarding
 * them on, each listed once. Throws on a site it doesn't know, since quietly serving every site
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
  return [...new Set(listed.filter(isKnockSiteId))];
}

/** Whether this deployment leaves some sites to other deployments. */
export function servesSomeSitesOnly(env: ServedSitesEnv): boolean {
  return servedSites(env).length < KNOCK_SITE_IDS.length;
}
