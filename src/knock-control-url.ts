import { DEFAULT_KNOCK_SITE, type KnockSiteId } from "./knock-sites";

export type KnockControlUrlEnv = {
  KNOCK_CONTROL_URL: string;
  KNOCK_EU1_CONTROL_URL?: string;
};

export type KnockApiUrlEnv = {
  KNOCK_API_URL?: string;
  KNOCK_EU1_API_URL?: string;
};

export type KnockDashboardUrlEnv = {
  KNOCK_DASHBOARD_URL?: string;
  KNOCK_EU1_DASHBOARD_URL?: string;
};

const DEFAULT_EU1_CONTROL_URL = "https://control.eu.knock.app";
const DEFAULT_API_URL = "https://api.knock.app";
const DEFAULT_EU1_API_URL = "https://api.eu.knock.app";

const withoutTrailingSlash = (url: string) => url.replace(/\/+$/, "");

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
  return withoutTrailingSlash(url);
}

/** Public API base URL for a site, e.g. https://api.knock.app. */
export function getKnockApiBaseUrl(
  env: KnockApiUrlEnv,
  site: KnockSiteId = DEFAULT_KNOCK_SITE,
): string {
  const url =
    site === "eu1"
      ? env.KNOCK_EU1_API_URL || DEFAULT_EU1_API_URL
      : env.KNOCK_API_URL || DEFAULT_API_URL;
  return withoutTrailingSlash(url);
}

/**
 * Dashboard base URL for a site, e.g. https://dashboard.knock.app, or
 * undefined when its variable is unset, which turns dashboard links off.
 */
export function getKnockDashboardBaseUrl(
  env: KnockDashboardUrlEnv,
  site: KnockSiteId = DEFAULT_KNOCK_SITE,
): string | undefined {
  const url = site === "eu1" ? env.KNOCK_EU1_DASHBOARD_URL : env.KNOCK_DASHBOARD_URL;
  return url ? withoutTrailingSlash(url) : undefined;
}
