import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import * as Sentry from "@sentry/cloudflare";
import { z } from "zod";

import { executeTool, type ExecutorContext } from "../http/executor";
import { pruneDefs } from "../overrides/schema";
import type { JsonSchema, RegisteredTool } from "../registry";
import { queryWords, resolveName } from "./names";

/** Schemas up to this size come back whole from `info` / `schema`; larger ones are summarised. */
const EXEC_SCHEMA_CHAR_LIMIT = 48_000;
const SEARCH_LIMIT = 15;
/** A pattern can match a whole family of tools, so it shows more before cutting off. */
const PATTERN_SEARCH_LIMIT = 50;
/** Characters that only make sense in a pattern: a query with any of them is a regex. */
const STRONG_REGEX_CHARS = /[|()[\]\\*+^$]/;
/** Characters that also appear in plain words ("in-app", "e.g."): a pattern only in a one-word query. */
const WEAK_REGEX_CHARS = /[-.?]/;
/** Longer queries are ranked as words, so a pattern can't get expensive. */
const MAX_PATTERN_CHARS = 100;
/** Patterns run against this much of each description, which bounds the work per tool. */
const PATTERN_DESCRIPTION_CHARS = 200;

/** Whether a search query is a regex rather than words to rank. */
function isPattern(query: string): boolean {
  const q = query.trim();
  if (q.length > MAX_PATTERN_CHARS) return false;
  return STRONG_REGEX_CHARS.test(q) || (WEAK_REGEX_CHARS.test(q) && !/\s/.test(q));
}

type Node = Record<string, unknown>;

function isNode(value: unknown): value is Node {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown): CallToolResult {
  return {
    content: [
      { type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) },
    ],
  };
}

function error(message: string): CallToolResult {
  return { content: [{ type: "text", text: message }], isError: true };
}

function kind(tool: RegisteredTool): string {
  if (tool.annotations.readOnlyHint) return "read";
  return tool.annotations.destructiveHint ? "write, destructive" : "write";
}

/**
 * Tools matching `query` as a case-insensitive regular expression against
 * their name (with `_` or `-`), title and description, name matches first.
 * Undefined when the query isn't a valid pattern.
 */
function patternSearch(tools: RegisteredTool[], query: string): RegisteredTool[] | undefined {
  let pattern: RegExp;
  try {
    pattern = new RegExp(query.trim(), "i");
  } catch {
    return undefined;
  }
  const nameMatches = (t: RegisteredTool) =>
    pattern.test(t.name) || pattern.test(t.name.replace(/_/g, "-"));
  return tools
    .filter(
      (t) =>
        nameMatches(t) ||
        pattern.test(t.title) ||
        pattern.test(t.description.slice(0, PATTERN_DESCRIPTION_CHARS)),
    )
    .sort(
      (a, b) => Number(nameMatches(b)) - Number(nameMatches(a)) || a.name.localeCompare(b.name),
    );
}

/** Every tool name, grouped by toolset: compact enough to scan all of them at once. */
function listTools(tools: RegisteredTool[]): string {
  const byToolset = new Map<string, string[]>();
  for (const tool of tools) {
    byToolset.set(tool.toolset, [...(byToolset.get(tool.toolset) ?? []), tool.name]);
  }
  return [...byToolset.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([toolset, names]) => `${toolset}: ${names.sort().join(", ")}`)
    .join("\n");
}

/**
 * Ranks tools by how many query words appear in their name, title, toolset and
 * description. Ties go to the name the query covers most closely, so "list
 * workflows" puts list_workflows before list_workflow_recipient_runs.
 */
function searchTools(tools: RegisteredTool[], query: string): RegisteredTool[] {
  const words = queryWords(query);
  if (!words.length) return [];
  const matches = (part: string, word: string) =>
    part === word || part === word.replace(/s$/, "") || part.replace(/s$/, "") === word;
  const scored = tools
    .map((tool) => {
      const name = tool.name.toLowerCase();
      const parts = name.split("_");
      const head = `${name} ${tool.title} ${tool.toolset}`.toLowerCase();
      const body = tool.description.toLowerCase();
      let score = 0;
      for (const word of words) {
        if (parts.some((part) => matches(part, word))) score += 3;
        else if (head.includes(word)) score += 2;
        else if (body.includes(word)) score += 1;
      }
      const uncovered = parts.filter((part) => !words.some((word) => matches(part, word))).length;
      return { tool, score, uncovered };
    })
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || a.uncovered - b.uncovered || a.tool.name.localeCompare(b.tool.name),
    );
  return scored.slice(0, SEARCH_LIMIT).map((entry) => entry.tool);
}

function deref(node: unknown, root: JsonSchema): unknown {
  let current = node;
  const seen = new Set<string>();
  while (
    isNode(current) &&
    typeof current.$ref === "string" &&
    current.$ref.startsWith("#/$defs/")
  ) {
    const name = current.$ref.slice("#/$defs/".length);
    if (seen.has(name)) break;
    seen.add(name);
    current = isNode(root.$defs) ? root.$defs[name] : undefined;
  }
  return current;
}

function describeType(node: unknown, root: JsonSchema): string {
  const resolved = deref(node, root);
  if (!isNode(resolved)) return "any";
  if (Array.isArray(resolved.enum))
    return `one of ${resolved.enum.map((v) => JSON.stringify(v)).join(", ")}`;
  const variants = (resolved.anyOf ?? resolved.oneOf) as unknown[] | undefined;
  if (Array.isArray(variants)) return variants.map((v) => describeType(v, root)).join(" | ");
  if (Array.isArray(resolved.allOf) && resolved.allOf.length === 1)
    return describeType(resolved.allOf[0], root);
  const type = Array.isArray(resolved.type)
    ? resolved.type.join(" | ")
    : String(resolved.type ?? "object");
  if (type === "array") return `array of ${describeType(resolved.items, root)}`;
  return type;
}

function isComplex(node: unknown, root: JsonSchema): boolean {
  const resolved = deref(node, root);
  if (!isNode(resolved)) return false;
  return Boolean(
    resolved.properties || resolved.items || resolved.anyOf || resolved.oneOf || resolved.allOf,
  );
}

/** A drill-down hint for a field the summary doesn't expand. */
function next(toolName: string, field: string): string {
  return `DO NOT GUESS this shape. Run exec with command "schema", tool "${toolName}", field "${field}".`;
}

function refName(node: unknown): string | undefined {
  return isNode(node) && typeof node.$ref === "string" && node.$ref.startsWith("#/$defs/")
    ? node.$ref.slice("#/$defs/".length)
    : undefined;
}

/**
 * A compact view of a schema too big to return whole: an object's fields,
 * an array's items or a union's variants, each complex part with a hint
 * naming the field (or `$defs.<Name>`) to ask for next.
 */
function summarise(node: unknown, root: JsonSchema, toolName: string, path: string): Node {
  const resolved = deref(node, root);
  if (!isNode(resolved)) return { type: describeType(node, root) };
  const prefix = path ? `${path}.` : "";

  const variants = (resolved.anyOf ?? resolved.oneOf) as unknown[] | undefined;
  if (Array.isArray(variants) && !isNode(resolved.properties)) {
    return {
      one_of: variants.map((variant) => {
        const name = refName(variant);
        const target = deref(variant, root);
        const description =
          isNode(target) && typeof target.description === "string" ? target.description : undefined;
        return {
          ...(name ? { def: name } : { type: describeType(variant, root) }),
          ...(description ? { description: truncate(description) } : {}),
          ...(name && isComplex(variant, root) ? { next: next(toolName, `$defs.${name}`) } : {}),
        };
      }),
    };
  }

  if (resolved.items !== undefined && !isNode(resolved.properties)) {
    return { type: "array", items: summarise(resolved.items, root, toolName, path) };
  }

  const properties = isNode(resolved.properties) ? resolved.properties : {};
  const required = new Set(Array.isArray(resolved.required) ? (resolved.required as string[]) : []);
  const fields: Node = {};
  for (const [name, schema] of Object.entries(properties)) {
    const target = deref(schema, root);
    const field: Node = { type: describeType(schema, root), required: required.has(name) };
    const description =
      isNode(schema) && typeof schema.description === "string"
        ? schema.description
        : isNode(target) && typeof target.description === "string"
          ? target.description
          : undefined;
    if (description) field.description = truncate(description);
    if (isComplex(schema, root)) field.next = next(toolName, `${prefix}${name}`);
    fields[name] = field;
  }
  return { summarised: true, fields };
}

function truncate(value: string): string {
  return value.length > 300 ? `${value.slice(0, 300)}…` : value;
}

/**
 * Finds the subschema at a dot path (`workflow.steps`), stepping through refs,
 * arrays and unions. `$defs.<Name>` starts from a named definition.
 */
function resolveField(root: JsonSchema, path: string): unknown {
  const segments = path.split(".").filter(Boolean);
  let node: unknown = root;
  if (segments[0] === "$defs") {
    node = isNode(root.$defs) ? root.$defs[segments[1] ?? ""] : undefined;
    segments.splice(0, 2);
  }
  for (const segment of segments) {
    if (node === undefined) return undefined;
    node = findProperty(node, segment, root);
  }
  return node;
}

function findProperty(node: unknown, name: string, root: JsonSchema): unknown {
  const resolved = deref(node, root);
  if (!isNode(resolved)) return undefined;
  if (isNode(resolved.properties) && name in resolved.properties) return resolved.properties[name];
  if (resolved.items !== undefined) return findProperty(resolved.items, name, root);
  for (const key of ["allOf", "anyOf", "oneOf"]) {
    const variants = resolved[key];
    if (!Array.isArray(variants)) continue;
    for (const variant of variants) {
      const found = findProperty(variant, name, root);
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

function schemaWithDefs(node: unknown, root: JsonSchema): JsonSchema {
  const base = isNode(node) ? node : {};
  return pruneDefs({ ...base, $defs: root.$defs });
}

/** The exec tools a session registers: one `exec`, or `exec_read` (+ `exec_write`) when split. */
export function execToolNames(split: boolean, canWrite: boolean): string[] {
  if (!split) return ["exec"];
  return canWrite ? ["exec_read", "exec_write"] : ["exec_read"];
}

/** Which exec tool calls `tool`. */
export function execToolFor(tool: RegisteredTool, split: boolean): string {
  if (!split) return "exec";
  return tool.annotations.readOnlyHint ? "exec_read" : "exec_write";
}

function info(tool: RegisteredTool, split: boolean): unknown {
  const schema = tool.inputSchema;
  const whole = JSON.stringify(schema).length <= EXEC_SCHEMA_CHAR_LIMIT;
  return {
    name: tool.name,
    title: tool.title,
    description: tool.description,
    toolset: tool.toolset,
    kind: kind(tool),
    call_with: execToolFor(tool, split),
    input_schema: whole ? schema : summarise(schema, schema, tool.name, ""),
  };
}

function schemaOf(tool: RegisteredTool, field: string): unknown {
  const root = tool.inputSchema;
  const node = resolveField(root, field);
  if (node === undefined) return undefined;
  const withDefs = schemaWithDefs(node, root);
  if (JSON.stringify(withDefs).length <= EXEC_SCHEMA_CHAR_LIMIT)
    return { tool: tool.name, field, schema: withDefs };
  return { tool: tool.name, field, schema: summarise(node, root, tool.name, field) };
}

export interface ExecToolsConfig {
  /** Every tool this session's settings select, writes included unless readonly. */
  tools: RegisteredTool[];
  executor: ExecutorContext;
  /** Whether the session can call tools that change data (false under readonly). */
  canWrite: boolean;
  /**
   * exec_read + exec_write instead of one exec tool, so a client can allow
   * reads and ask before writes.
   */
  split: boolean;
  /** Where a tool this connection doesn't have went (a v1 name) or how to reach it. */
  whereIs?: (name: string) => string | undefined;
}

const COMMANDS_HELP = `Commands (all scoped to this connection's tools):
- search: find tools. Pass query: plain words are ranked by relevance (e.g. "list workflows" or "user preferences"); a query with | ( ) [ ] * + ^ $, or a single word with - . or ?, is a case-insensitive pattern matched against names, titles and the start of descriptions (e.g. "user-preference" for every user preference tool, or "^(get|list)_message"). Hyphens and underscores in names match either way.
- tools: every tool name on this connection, grouped by toolset. Prefer search; this lists them all.
- info: a tool's description and input schema. Pass tool. Large schemas come back summarised with a "next" hint per complex field.
- schema: one field's schema. Pass tool and field as a dot path, e.g. "workflow.steps", or "$defs.<Name>" for a named definition from a summary.
- call: run a tool. Pass tool and args (an object matching its input schema).
Always run info (and schema for any field marked "next") before call; don't guess argument shapes.`;

export function registerExecTools(server: McpServer, config: ExecToolsConfig): void {
  const byName = new Map(config.tools.map((t) => [t.name, t]));
  const inputSchema = {
    command: z
      .enum(["search", "tools", "info", "schema", "call"])
      .describe("What to do; see the tool description"),
    query: z.string().optional().describe("search: what you're looking for"),
    tool: z.string().optional().describe("info, schema, call: the tool name"),
    field: z.string().optional().describe("schema: dot path to a field, e.g. workflow.steps"),
    args: z.record(z.string(), z.unknown()).optional().describe("call: the tool's arguments"),
  };

  const handler =
    (execName: string, canWrite: boolean) =>
    async (input: {
      command: "search" | "tools" | "info" | "schema" | "call";
      query?: string;
      tool?: string;
      field?: string;
      args?: Record<string, unknown>;
    }): Promise<CallToolResult> => {
      Sentry.setTag("knock.tool", execName);
      Sentry.setTag("knock.exec_command", input.command);

      if (input.command === "tools") return text(listTools(config.tools));

      if (input.command === "search") {
        if (!input.query?.trim()) return error('search needs a query, e.g. "list workflows".');
        if (isPattern(input.query)) {
          const matched = patternSearch(config.tools, input.query);
          // A pattern that's invalid or matches nothing falls back to ranking its words.
          if (matched?.length) {
            const shown = matched.slice(0, PATTERN_SEARCH_LIMIT);
            const more = matched.length - shown.length;
            return text(
              shown.map((t) => `${t.name} — ${t.title} [${t.toolset}; ${kind(t)}]`).join("\n") +
                (more ? `\n…and ${more} more; narrow the pattern.` : ""),
            );
          }
        }
        const found = searchTools(config.tools, input.query);
        if (!found.length)
          return text(`No tools match "${input.query}". Try other words, e.g. the resource name.`);
        return text(
          found.map((t) => `${t.name} — ${t.title} [${t.toolset}; ${kind(t)}]`).join("\n"),
        );
      }

      // Hyphens and case don't matter: list-workflows is list_workflows.
      const tool = input.tool
        ? (byName.get(input.tool) ?? byName.get(resolveName(input.tool, byName.keys()) ?? ""))
        : undefined;
      if (!input.tool) return error(`${input.command} needs a tool name. Run search first.`);
      if (!tool)
        return error(
          config.whereIs?.(input.tool) ??
            `No tool named ${input.tool} on this connection. Run search to find one.`,
        );

      if (input.command === "info") return text(info(tool, config.split));

      if (input.command === "schema") {
        if (!input.field) return error('schema needs a field, e.g. "workflow.steps".');
        const result = schemaOf(tool, input.field);
        if (result === undefined)
          return error(`${tool.name} has no field ${input.field}. Run info to see its fields.`);
        return text(result);
      }

      if (!tool.annotations.readOnlyHint && !canWrite) {
        return error(
          config.split
            ? `${tool.name} changes data, so exec_read won't run it. Call it with exec_write.`
            : `${tool.name} changes data, and this connection is read-only.`,
        );
      }
      Sentry.setTag("knock.exec_tool", tool.name);
      return executeTool(tool, input.args ?? {}, config.executor);
    };

  if (!config.split) {
    // One tool for reads and writes. Not marked destructive: clients that honour
    // destructiveHint would ask before every call, reads included. Destructive Knock
    // tools still need a confirmation token from their _prepare tool.
    const title = config.canWrite ? "Knock API" : "Knock API (read-only)";
    server.registerTool(
      "exec",
      {
        title,
        description: `Discover and call Knock API tools (Management API and public API) without loading every tool's schema up front.${config.canWrite ? " Covers tools that read and tools that create, change, send or delete." : " This connection is read-only: tools that change data are refused."}\n\n${COMMANDS_HELP}`,
        inputSchema,
        annotations: {
          title,
          readOnlyHint: !config.canWrite,
          destructiveHint: false,
          idempotentHint: !config.canWrite,
          openWorldHint: true,
        },
      },
      handler("exec", config.canWrite),
    );
    return;
  }

  server.registerTool(
    "exec_read",
    {
      title: "Knock API (read)",
      description: `Discover and call read-only Knock API tools (Management API and public API) without loading every tool's schema up front.\n\n${COMMANDS_HELP}\n\nexec_read runs every command, but only calls tools that don't change data.${config.canWrite ? " Use exec_write to call the rest." : ""}`,
      inputSchema,
      annotations: {
        title: "Knock API (read)",
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    handler("exec_read", false),
  );

  if (config.canWrite) {
    server.registerTool(
      "exec_write",
      {
        title: "Knock API (write)",
        description: `Discover and call any Knock API tool on this connection, including ones that create, change, send or delete.\n\n${COMMANDS_HELP}\n\nPrefer exec_read for discovery and read-only calls; use exec_write only to call tools that change data.`,
        inputSchema,
        annotations: {
          title: "Knock API (write)",
          readOnlyHint: false,
          destructiveHint: true,
          idempotentHint: false,
          openWorldHint: true,
        },
      },
      handler("exec_write", true),
    );
  }
}
