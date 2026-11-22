import type { JsonSchema, ToolAnnotations } from "../registry/types";

/**
 * Hand-tuned changes merged over a generated tool at runtime.
 * Keyed by the generated name (the operationId in snake_case), so a rename
 * doesn't change the key. Add a field only when a real tool needs it.
 */
export interface ToolOverride {
  /** Rename the tool, e.g. when two tools are easy to confuse. */
  name?: string;
  /** Replaces the generated description. */
  description?: string;
  /**
   * Merged over the generated hints. Write tools are opt-in: a generated tool
   * that isn't read-only is only exposed once its override sets annotations.
   */
  annotations?: Partial<ToolAnnotations>;
  /** Replaces the toolset derived from the operation's first tag. */
  toolset?: string;
  exclude?: boolean;
  /**
   * Trims what tools mode advertises. Exec mode still serves the full
   * generated schema, and the API validates the full request either way.
   */
  inputSchema?: (generated: JsonSchema) => JsonSchema;
}

export type Overrides = Record<string, ToolOverride>;

/** Annotation presets for reviewed write tools. */
export const HINTS = {
  /** Creates something new; repeating it creates another. */
  creates: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  /** Reversible state changes such as marking read or unarchiving. */
  reversible: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
  /** Replaces or removes existing data; repeating it has the same result. */
  overwrites: { readOnlyHint: false, destructiveHint: true, idempotentHint: true },
  /** Sends, runs, promotes or otherwise acts; repeating it acts again. */
  acts: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
  /** No side effects, but not a GET. */
  reads: { readOnlyHint: true, destructiveHint: false, idempotentHint: false },
} satisfies Record<string, Partial<ToolAnnotations>>;
