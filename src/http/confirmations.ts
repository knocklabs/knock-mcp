/** How long a confirmation token stays valid. Keep in sync with CONFIRMATION_MINUTES in the generator. */
export const CONFIRMATION_TTL_MS = 15 * 60 * 1000;
const MAX_PENDING = 100;

interface Pending {
  tool: string;
  digest: string;
  expiresAt: number;
}

/** The arguments a confirmation covers: everything except the token itself, with keys sorted. */
export function argsDigest(args: Record<string, unknown>): string {
  const sort = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(sort);
    if (value && typeof value === "object") {
      return Object.fromEntries(
        Object.keys(value as Record<string, unknown>)
          .filter((key) => key !== "confirmation_token")
          .sort()
          .map((key) => [key, sort((value as Record<string, unknown>)[key])]),
      );
    }
    return value;
  };
  return JSON.stringify(sort(args));
}

/**
 * One-time confirmation tokens for tools that need confirmation, as PostHog
 * does. `<name>_prepare` issues a token for one tool and one set of
 * arguments; the tool consumes it. Tokens live in the session's memory, so
 * they can't cross sessions, and expire after CONFIRMATION_TTL_MS.
 *
 * This is a guard that makes the agent show the user what will happen and
 * get their go-ahead, not an authorization check: the session's token
 * already allows the action.
 */
export class ConfirmationStore {
  private readonly pending = new Map<string, Pending>();
  private readonly now: () => number;

  constructor(now: () => number = Date.now) {
    this.now = now;
  }

  issue(tool: string, args: Record<string, unknown>): string {
    this.prune();
    const token = crypto.randomUUID();
    this.pending.set(token, {
      tool,
      digest: argsDigest(args),
      expiresAt: this.now() + CONFIRMATION_TTL_MS,
    });
    return token;
  }

  /** Uses up the token in `args.confirmation_token`. Returns an error message, or null when it's valid. */
  consume(tool: string, args: Record<string, unknown>): string | null {
    const prepare = `${tool}_prepare`;
    const token = args.confirmation_token;
    if (typeof token !== "string" || !token) {
      return `${tool} needs confirmation. Call ${prepare} with the same arguments, show the user what it returns, and call ${tool} again with its confirmation_token once they confirm.`;
    }
    const entry = this.pending.get(token);
    if (!entry || entry.expiresAt <= this.now()) {
      this.pending.delete(token);
      return `That confirmation_token is unknown, already used or expired. Call ${prepare} again and get the user's confirmation.`;
    }
    if (entry.tool !== tool) {
      return `That confirmation_token was issued for ${entry.tool}, not ${tool}. Call ${prepare}.`;
    }
    if (entry.digest !== argsDigest(args)) {
      return `These arguments differ from the ones ${prepare} checked. Call ${prepare} again with these arguments and confirm with the user.`;
    }
    this.pending.delete(token);
    return null;
  }

  private prune(): void {
    const now = this.now();
    for (const [token, entry] of this.pending) {
      if (entry.expiresAt <= now) this.pending.delete(token);
    }
    while (this.pending.size >= MAX_PENDING) {
      const oldest = this.pending.keys().next().value;
      if (oldest === undefined) break;
      this.pending.delete(oldest);
    }
  }
}
