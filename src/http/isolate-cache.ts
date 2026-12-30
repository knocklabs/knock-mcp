/** How long a value stays cached in an isolate. */
export const ISOLATE_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_ENTRIES = 500;

/**
 * Values kept between requests that reach the same isolate. Isolates serve
 * many callers, so every key must say whose value it is (see `credentialKey`
 * in session-auth).
 *
 * Holds values, never promises: a request can't wait on another one's I/O.
 */
export class IsolateCache<T> {
  private readonly entries = new Map<string, { value: T; expiresAt: number }>();
  private readonly now: () => number;

  constructor(now: () => number = Date.now) {
    this.now = now;
  }

  get(key: string): T | undefined {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= this.now()) {
      this.entries.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: T): void {
    // Re-inserting moves the key to the end, so the first key is always the oldest.
    this.entries.delete(key);
    while (this.entries.size >= MAX_ENTRIES) {
      this.entries.delete(this.entries.keys().next().value as string);
    }
    this.entries.set(key, { value, expiresAt: this.now() + ISOLATE_CACHE_TTL_MS });
  }

  delete(key: string): void {
    this.entries.delete(key);
  }
}
