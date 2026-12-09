/**
 * Serves tools/list and tools/call on the low-level server: the generated
 * tools' input schemas are JSON Schema, served as they are rather than
 * converted to zod for McpServer.registerTool. Hand-written tools join the
 * same list with their zod schemas converted to JSON Schema.
 */
import { Validator } from "@cfworker/json-schema";
import type { CallToolResult, McpServer, ServerContext } from "@modelcontextprotocol/server";
import * as Sentry from "@sentry/cloudflare";
import { z } from "zod";

import { knockAgentTools } from "./agent/knock-agent-tools";
import { generatedCatalog, handwrittenEntry, type CatalogEntry } from "./catalog";
import { apiTools } from "./generated/api";
import { mapiTools } from "./generated/mapi";
import { errorResult, executeGeneratedTool, type ExecutorEnv } from "./http/executor";
import type { SessionConfig } from "./session-config";
import { searchDocumentationTool } from "./tools/docs";
import { execTools } from "./tools/exec";
import { schemaLookupTool } from "./tools/schema-lookup";
import type { HandwrittenTool } from "./tools/types";
import type { JSONSchema } from "./tool-types";
import type { Props } from "./types";

let catalog: CatalogEntry[] | undefined;

/** The generated catalog, merged once per isolate. */
export function getGeneratedCatalog(): CatalogEntry[] {
  catalog ??= generatedCatalog({ mapi: mapiTools, api: apiTools });
  return catalog;
}

const validators = new Map<string, Validator>();

function validatorFor(entry: CatalogEntry): Validator {
  let validator = validators.get(entry.name);
  if (!validator) {
    validator = new Validator(entry.inputSchema as never, "2020-12", false);
    validators.set(entry.name, validator);
  }
  return validator;
}

/** A hand-written tool's JSON Schema, as the SDK would serve it. */
function jsonSchemaOf(tool: HandwrittenTool): JSONSchema {
  const { $schema: _, ...schema } = z.toJSONSchema(tool.schema, {
    target: "draft-2020-12",
  }) as JSONSchema;
  return schema;
}

export interface Selection {
  /** What tools/list returns. */
  listed: CatalogEntry[];
  /** Everything the URL allows, exec-only tools included: what exec can search and call. */
  available: CatalogEntry[];
  /** Tool names in `tools` or `exclude_tools` that don't exist. */
  unknownTools: string[];
}

/** Which entries a connection's settings allow. */
export function selectTools(entries: CatalogEntry[], config: SessionConfig): Selection {
  const known = new Set(entries.filter((e) => !e.excluded).map((e) => e.name));
  const unknownTools = [...config.tools, ...config.excludeTools].filter((name) => !known.has(name));
  const available = entries.filter((entry) => {
    if (entry.excluded) return false;
    const inToolsets = config.toolsets === "all" || config.toolsets.includes(entry.toolset);
    if (!inToolsets && !config.tools.includes(entry.name)) return false;
    if (config.excludeTools.includes(entry.name)) return false;
    return !config.readonly || entry.annotations.readOnlyHint;
  });
  return { listed: available.filter((e) => !e.execOnly), available, unknownTools };
}

export interface RegistryInput {
  env: Env;
  props: Props;
  config: SessionConfig;
}

export interface Registry {
  selection: Selection;
  /** What tools/list serves, in order. */
  tools: CatalogEntry[];
  /** Server instructions describing this connection's tools. */
  instructions: string;
  /**
   * Installs the tools/list and tools/call handlers. Call before analytics
   * instrumentation, so it wraps them.
   */
  install(server: McpServer): void;
}

/** Builds the request's tool list from its settings. */
export function buildRegistry(input: RegistryInput): Registry {
  const { env, props, config } = input;

  const handwrittenTools = [...knockAgentTools(env, props), searchDocumentationTool];
  const handlers = new Map<string, HandwrittenTool>();
  const entries: CatalogEntry[] = [...getGeneratedCatalog()];
  for (const tool of handwrittenTools) {
    handlers.set(tool.name, tool);
    entries.push(entryFor(tool));
  }

  const selection = selectTools(entries, config);
  const call = (entry: CatalogEntry, args: unknown, ctx: ServerContext) =>
    callEntry(entry, args, ctx, { env, props, handlers });

  let tools: CatalogEntry[];
  if (config.mode === "exec") {
    // Hand-written tools stay listed; the generated ones go through exec.
    const exec = execTools(
      { available: selection.available.filter((e) => e.generated), call },
      config.readonly,
    );
    for (const tool of exec) handlers.set(tool.name, tool);
    tools = [...exec.map(entryFor), ...selection.available.filter((e) => !e.generated)];
  } else {
    // get_tool_schema serves the fields that tools/list summarizes.
    const lookup = schemaLookupTool(selection.available.filter((e) => e.generated));
    handlers.set(lookup.name, lookup);
    tools = [...selection.listed, entryFor(lookup)];
  }

  const listedByName = new Map(tools.map((entry) => [entry.name, entry]));
  const allByName = new Map(entries.map((entry) => [entry.name, entry]));

  const install = (server: McpServer) => {
    server.server.setRequestHandler("tools/list", () => ({
      tools: tools.map((entry) => ({
        name: entry.name,
        title: entry.title,
        description: entry.description,
        inputSchema: entry.listedSchema as { type: "object"; [key: string]: unknown },
        // Claude Connectors Directory checks annotations.title, not only the top-level title.
        annotations: { title: entry.title, ...entry.annotations },
      })),
    }));

    server.server.setRequestHandler("tools/call", async (request, ctx) => {
      const { name, arguments: args } = request.params;
      const entry = listedByName.get(name);
      const result = entry
        ? await call(entry, args ?? {}, ctx)
        : errorResult(unavailableMessage(name, allByName.get(name), config));
      return server.server.projectCallToolResult(result, undefined) as CallToolResult;
    });
  };

  return { selection, tools, instructions: buildInstructions(config, selection, tools), install };
}

function entryFor(tool: HandwrittenTool): CatalogEntry {
  return handwrittenEntry({
    name: tool.name,
    title: tool.title,
    description: tool.description,
    toolset: tool.toolset,
    inputSchema: jsonSchemaOf(tool),
    annotations: tool.annotations,
  });
}

async function callEntry(
  entry: CatalogEntry,
  args: unknown,
  ctx: ServerContext,
  deps: { env: Env; props: Props; handlers: Map<string, HandwrittenTool> },
): Promise<CallToolResult> {
  Sentry.setTag("knock.tool", entry.name);
  const handwrittenTool = deps.handlers.get(entry.name);
  if (handwrittenTool) {
    const parsed = handwrittenTool.schema.safeParse(args);
    if (!parsed.success) {
      return errorResult(`Invalid arguments for ${entry.name}: ${z.prettifyError(parsed.error)}`);
    }
    return handwrittenTool.run(parsed.data, ctx);
  }

  const generated = entry.generated;
  if (!generated) return errorResult(`Tool ${entry.name} has no handler`);
  if (!args || typeof args !== "object" || Array.isArray(args)) {
    return errorResult(`Arguments for ${entry.name} must be a JSON object`);
  }
  const validation = validatorFor(entry).validate(args);
  if (!validation.valid) {
    const problems = validation.errors
      .filter((error) => error.keyword !== "properties" && error.keyword !== "$ref")
      .slice(0, 10)
      .map((error) => `- ${error.instanceLocation}: ${error.error}`);
    return errorResult(`Invalid arguments for ${entry.name}:\n${problems.join("\n")}`);
  }
  Sentry.setTag("knock.operation_id", generated.operationId);
  const result = await executeGeneratedTool(generated, args as Record<string, unknown>, {
    env: deps.env as ExecutorEnv,
    props: deps.props,
    signal: ctx.mcpReq.signal,
  });
  Sentry.setTag("knock.tool_error", result.isError ? "true" : "false");
  return result;
}

/** v1 tool names, for a pointer to what replaced them. */
const REMOVED_TOOLS: Record<string, string> = {
  search_mapi:
    'Code mode was removed. Use the Management API tools directly, or exec_read with "search <words>" (add mode=exec to the MCP URL).',
  execute_mapi_read:
    "Code mode was removed. Use the read tools, such as list_workflows or get_workflow.",
  execute_mapi_write:
    "Code mode was removed. Use the write tools, such as upsert_workflow or commit_all_changes.",
};

function unavailableMessage(
  name: string,
  entry: CatalogEntry | undefined,
  config: SessionConfig,
): string {
  if (Object.hasOwn(REMOVED_TOOLS, name))
    return `Tool ${name} no longer exists. ${REMOVED_TOOLS[name]}`;
  if (!entry || entry.excluded) return `Tool ${name} not found`;
  if (config.readonly && !entry.annotations.readOnlyHint) {
    return `Tool ${name} changes data, and this connection is read-only.`;
  }
  if (config.mode === "exec" && entry.generated) {
    return `This connection is in exec mode: run it with exec_${entry.annotations.readOnlyHint ? "read" : "write"} and the command "call ${name} {...}".`;
  }
  if (entry.execOnly) {
    return `Tool ${name} is too large for this client's tool list. Add mode=exec to the MCP URL and run it through exec_write.`;
  }
  return `Tool ${name} isn't enabled on this connection. Add toolsets=${entry.toolset} (or tools=${name}) to the MCP URL and reconnect.`;
}

/** Above this, the instructions suggest exec mode. Every tool together is about 70K. */
const TOOLS_MODE_WARNING_TOKENS = 100_000;

function buildInstructions(
  config: SessionConfig,
  selection: Selection,
  tools: CatalogEntry[],
): string {
  const lines = [
    "Knock's MCP server: manage notification workflows, templates, guides, broadcasts and commits through the Knock Management API, and users, objects, tenants, messages and workflow triggers through the Knock public API.",
    "Tools that take an environment fall back to the account's default environment when it is omitted. Changes made in development need commit_all_changes, then promote_all_commits, to reach production.",
    "For multi-step authoring (a new workflow with several steps and templates), prefer start_knock_agent.",
  ];
  if (config.mode === "exec") {
    lines.push(
      'This connection uses exec mode: run exec_read with "search <words>" to find a tool, "info <tool>" for its arguments, then "call <tool> <json>". Use exec_write for tools that change data.',
    );
  } else {
    lines.push(
      "Large inputs, such as a workflow's steps, a template or inline recipients, are summarized in the tool list. Their descriptions say to call get_tool_schema: fetch the full schema before building those values, rather than guessing their shape.",
    );
    const tokens = tools.reduce((sum, e) => sum + e.tokens, 0);
    if (tokens > TOOLS_MODE_WARNING_TOKENS) {
      lines.push(
        `This connection lists ${tools.length} tools (~${Math.round(tokens / 1000)}K tokens of definitions). If that is too many for the client, add mode=exec to the MCP URL.`,
      );
    }
    const execOnly = selection.available.filter((e) => e.execOnly).map((e) => e.name);
    if (execOnly.length) {
      lines.push(
        `Too large for tools mode, so only reachable with mode=exec: ${execOnly.join(", ")}.`,
      );
    }
  }
  if (config.readonly)
    lines.push("This connection is read-only: only tools that change nothing are available.");
  if (config.unknownToolsets.length) {
    lines.push(
      `Unknown toolsets in the MCP URL were ignored: ${config.unknownToolsets.join(", ")}.`,
    );
  }
  if (selection.unknownTools.length) {
    lines.push(
      `Unknown tool names in the MCP URL were ignored: ${selection.unknownTools.join(", ")}.`,
    );
  }
  lines.push(...config.notes);
  return lines.join("\n\n");
}
