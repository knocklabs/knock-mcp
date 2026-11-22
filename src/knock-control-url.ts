import { DEFAULT_KNOCK_SITE, type KnockSiteId } from "./knock-sites";

export type KnockControlUrlEnv = {
  KNOCK_CONTROL_URL: string;
  KNOCK_EU1_CONTROL_URL?: string;
};

const DEFAULT_EU1_CONTROL_URL = "https://control.eu.knock.app";

/**
 * Management API (control plane) base URL for a site, e.g. https://control.knock.app.
 * us1, and sessions from before sites existed, use `KNOCK_CONTROL_URL`.
 */
export function getKnockControlBaseUrl(
  env: KnockControlUrlEnv,
  site: KnockSiteId = DEFAULT_KNOCK_SITE,
): string {
  const url =
    site === "eu1" ? env.KNOCK_EU1_CONTROL_URL || DEFAULT_EU1_CONTROL_URL : env.KNOCK_CONTROL_URL;
  return url.replace(/\/$/, "");
}

/** Public API base URL, e.g. https://api.knock.app */
export function getKnockApiBaseUrl(env: { KNOCK_API_URL?: string }): string {
  return (env.KNOCK_API_URL || "https://api.knock.app").replace(/\/$/, "");
}
