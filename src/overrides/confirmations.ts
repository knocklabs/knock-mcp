/**
 * Building blocks for confirmation summaries, which live in each tool's
 * override (`confirm: { summary }`). A summary turns the tool's arguments
 * into a plain description of what the action will do, looking up the
 * affected record where it helps.
 *
 * Keep this module free of runtime imports from src/http: the generator
 * loads the overrides on plain Node. src/http/confirmations.ts
 * supplies `ConfirmationLookup`.
 */

export type ConfirmationArgs = Record<string, unknown>;

/** What a summary can look up; implemented in src/http/confirmations.ts with the session's credentials. */
export interface ConfirmationLookup {
  /**
   * GETs one resource. A 404 stops the confirmation with `notFound`; other
   * failures stop it with the response. `environment` picks the public API key.
   */
  read(
    request: { api: "mapi" | "api"; url: string; environment?: string },
    notFound: string,
  ): Promise<Record<string, unknown>>;
}

/**
 * What the user confirms. The same arguments must give the same content while
 * nothing has changed: it is built again before the action runs, which is
 * refused if it differs. `covers` adds state the text doesn't show.
 */
export type ConfirmationContent = string | { text: string; covers: string[] };

export type ConfirmationSummary = (
  args: ConfirmationArgs,
  tools: ConfirmationLookup,
) => Promise<ConfirmationContent>;

/** Thrown to stop the action, e.g. when the record doesn't exist. */
export class ConfirmationError extends Error {}

export const text = (value: unknown): string | undefined =>
  typeof value === "string" && value ? value : undefined;

export function environmentLabel(args: ConfirmationArgs): string {
  return text(args.environment) ? `the ${args.environment} environment` : "the default environment";
}

/** Query string for Management API reads, carrying the call's environment and branch. */
export function mapiQuery(args: ConfirmationArgs, extra: Record<string, string> = {}): string {
  const query = new URLSearchParams(extra);
  for (const key of ["environment", "branch"]) {
    const value = text(args[key]);
    if (value) query.set(key, value);
  }
  return query.size ? `?${query}` : "";
}

/** "3 users (a, b, c)", listing the first ten IDs. */
export function idList(ids: unknown, noun: string): string {
  const list = Array.isArray(ids) ? ids.map(String) : [];
  const shown = list.slice(0, 10).join(", ");
  return `${list.length} ${noun}${list.length === 1 ? "" : "s"} (${shown}${list.length > 10 ? ", …" : ""})`;
}

/** " (Ada, ada@example.com)" from a recipient record, or "" when it has neither. */
export function recipientLabel(record: Record<string, unknown>): string {
  const details = [text(record.name), text(record.email)].filter(Boolean).join(", ");
  return details ? ` (${details})` : "";
}

export const path = (...segments: string[]): string =>
  `/${segments.map((segment) => encodeURIComponent(segment)).join("/")}`;
