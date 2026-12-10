import type { JsonSchema, ToolAnnotations } from "../registry/types";
import type { ConfirmationSummary } from "./confirmations";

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
   * Require confirmation: the generator adds a read-only
   * `<name>_prepare` tool that runs `summary` and issues a signed token,
   * and this tool then needs that `confirmation_token`. The summary says in
   * plain words what the call will do, using src/overrides/confirmations.ts.
   */
  confirm?: { summary: ConfirmationSummary };
  /**
   * Trims the advertised schema, applied by the generator. Point anything you
   * loosen at a `learn` topic (skills/) or a tool that shows the real shape;
   * the API still validates the full request.
   */
  inputSchema?: SchemaTrim;
  /** How the executor shapes this tool's results; copied onto the generated tool. */
  response?: ResponseShape;
}

/** Result shaping for one tool. Public API results are always treated as untrusted. */
export interface ResponseShape {
  /**
   * Field paths left out of results, e.g. `entries.steps` on a list whose
   * entries are only useful as an index. The result says what was left out.
   */
  omit?: string[];
  /** The result holds content written outside the account (e.g. inbound events), so it's wrapped. */
  untrusted?: boolean;
}

export type Overrides = Record<string, ToolOverride>;

/** Rewrites a tool's input schema. */
export type SchemaTrim = (schema: JsonSchema) => JsonSchema;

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
