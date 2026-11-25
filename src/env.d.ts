/**
 * `worker-configuration.d.ts` (from `wrangler types`) is the source of truth for `Env` bindings.
 * - `COOKIE_ENCRYPTION_KEY`, `CONFIRMATION_SIGNING_KEY`, `POSTHOG_PROJECT_TOKEN`, and
 *   `SENTRY_DSN` are Wrangler secrets — do not add them to `wrangler.jsonc` vars (same
 *   binding name cannot be both a var and a secret).
 * - `DEV_ORIGIN` is local-only; set in `.dev.vars` when using `wrangler dev`.
 * - `KNOCK_CONTROL_URL` is the Management API base URL and `KNOCK_API_URL` the public
 *   API base URL (see `wrangler.jsonc` vars).
 * - Secret bindings are typed required (not `?`) so `Env` stays assignable to the
 *   generated `Cloudflare.Env` (the `cloudflare:workers` env export is typed against it).
 *   At runtime optional integrations may receive a blank value.
 */
interface Env {
  DEV_ORIGIN: string;
  COOKIE_ENCRYPTION_KEY: string;
  CONFIRMATION_SIGNING_KEY: string;
  POSTHOG_PROJECT_TOKEN: string;
  SENTRY_DSN: string;
}
