/**
 * `worker-configuration.d.ts` (from `wrangler types`) is the source of truth for `Env` bindings.
 * - `KNOCK_OAUTH_CLIENT_SECRET`, `CONFIRMATION_SIGNING_KEY`, `POSTHOG_PROJECT_TOKEN`, and
 *   `SENTRY_DSN` are Wrangler secrets — do not add them to `wrangler.jsonc` vars (same
 *   binding name cannot be both a var and a secret).
 * - `DEV_ORIGIN` is local-only; set in `.dev.vars` when using `wrangler dev`.
 * - `KNOCK_CONTROL_URL` / `KNOCK_EU1_CONTROL_URL` are each site's Management API base URL,
 *   `KNOCK_API_URL` / `KNOCK_EU1_API_URL` its public API, and `KNOCK_DASHBOARD_URL` /
 *   `KNOCK_EU1_DASHBOARD_URL` its dashboard (see `wrangler.jsonc` vars).
 * - `KNOCK_OAUTH_CLIENT_SECRET` authenticates this worker to control's token exchange.
 * - `CONFIRMATION_SIGNING_KEY` signs confirmation tokens (at least 32 bytes).
 * - `KNOCK_SERVED_SITES`, `MCP_ORIGIN` and the `EU1_MCP` service binding split sites across
 *   deployments (see `src/site-forwarding.ts` and the `eu1` env in `wrangler.jsonc`).
 * - Secret bindings are typed required (not `?`) so `Env` stays assignable to the
 *   generated `Cloudflare.Env` (the `cloudflare:workers` env export is typed against it).
 *   At runtime optional integrations may receive a blank value.
 */
interface Env {
  DEV_ORIGIN: string;
  KNOCK_OAUTH_CLIENT_SECRET: string;
  CONFIRMATION_SIGNING_KEY: string;
  POSTHOG_PROJECT_TOKEN: string;
  SENTRY_DSN: string;
}
