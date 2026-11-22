import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import * as Sentry from "@sentry/cloudflare";

import { registerKnockAgentTools } from "./agent/knock-agent-tools";
import { ApiKeyCache } from "./http/api-keys";
import { ConfirmationStore } from "./http/confirmations";
import type { ExecutorContext } from "./http/executor";
import { buildKnockMcpClientHeaders } from "./knock-client-user-agent";
import { getKnockApiBaseUrl, getKnockControlBaseUrl } from "./knock-control-url";
import { KNOCK_MCP_SERVER_VERSION } from "./mcp-server-version";
import { getRegistry, type JsonSchema, type Registry, type RegisteredTool } from "./registry";
import { resolveSessionConfig, selectTools, type SessionConfig } from "./session-config";
import { buildInstructions } from "./session-instructions";
import { resolveKnockAccessToken } from "./session-auth";
import { registerDocsTools } from "./tools/docs";
import { registerExecTools } from "./tools/exec";
import { registerLearnTool } from "./tools/learn";
import { advertiseJsonSchemas, registerGeneratedTools } from "./tools/generated";
import { HANDWRITTEN_TOOLS } from "./tools/handwritten";
import type { Props } from "./types";

export interface SessionTools {
  config: SessionConfig;
  warnings: string[];
  /** Generated tools the settings select (exec mode reaches all of them). */
  selected: RegisteredTool[];
  /** Generated tools listed as their own tools (tools mode only). */
  listed: RegisteredTool[];
  /** Selected but too large for tools mode. */
  execOnlyHidden: RegisteredTool[];
  handwritten: Set<string>;
}

/** Works out which tools a session gets from its props (URL settings or a v1 grant). */
function resolveSessionTools(props: Props, registry: Registry = getRegistry()): SessionTools {
  const config = resolveSessionConfig(props);
  const handwritten = HANDWRITTEN_TOOLS.map((tool) => ({ ...tool, generated: undefined }));
  // A <name>_prepare tool follows the tool it prepares, so settings select (or hide) them together.
  const generated = registry.tools
    .filter((tool) => !tool.prepares)
    .map((tool) => ({ ...tool, generated: tool }));
  const { tools: chosen, warnings } = selectTools([...generated, ...handwritten], config);

  const targets = chosen.flatMap((t) => (t.generated ? [t.generated] : []));
  const chosenNames = new Set(targets.map((t) => t.name));
  const prepares = registry.tools.filter((t) => t.prepares && chosenNames.has(t.prepares));
  const selected = [...targets, ...prepares].sort((a, b) => a.name.localeCompare(b.name));
  const exec = config.mode === "exec";
  return {
    config,
    warnings: [...config.warnings, ...warnings],
    selected,
    listed: exec ? [] : selected.filter((t) => !t.execOnly),
    execOnlyHidden: exec ? [] : selected.filter((t) => t.execOnly),
    handwritten: new Set<string>(chosen.filter((t) => !t.generated).map((t) => t.name)),
  };
}

function createExecutor(env: Env, props: Props): ExecutorContext {
  const controlBaseUrl = getKnockControlBaseUrl(env);
  const clientHeaders = buildKnockMcpClientHeaders(props.clientApplication);
  const mapiHeaders = async () => ({
    ...clientHeaders,
    Authorization: `Bearer ${await resolveKnockAccessToken(env, props)}`,
    "x-knock-client-id": props.clientId,
  });
  return {
    controlBaseUrl,
    apiBaseUrl: getKnockApiBaseUrl(env),
    mapiHeaders,
    clientHeaders,
    apiKeys: new ApiKeyCache({ controlBaseUrl, mapiHeaders }),
    confirmations: new ConfirmationStore(),
  };
}

/**
 * Builds the MCP server for one session: generated tools (tools mode) or
 * exec_read / exec_write (exec mode), plus the hand-written tools the
 * session's settings select. `instrument` runs last so analytics wraps the
 * final handlers.
 */
export function buildKnockServer(input: {
  env: Env;
  props: Props;
  instrument?: (server: McpServer) => void;
  registry?: Registry;
}): { server: McpServer; session: SessionTools } {
  const { env, props } = input;
  const session = resolveSessionTools(props, input.registry);
  const { config, listed, selected } = session;
  const execWrite = config.mode === "exec" && selected.some((t) => !t.annotations.readOnlyHint);

  Sentry.setTag("knock.mode", config.mode);
  Sentry.setTag("knock.config_source", config.source);
  Sentry.setTag("knock.readonly", String(config.readonly));

  const server = Sentry.wrapMcpServerWithSentry(
    new McpServer(
      { name: "Knock", version: KNOCK_MCP_SERVER_VERSION },
      {
        instructions: buildInstructions({
          config,
          warnings: session.warnings,
          listed,
          execOnlyHidden: session.execOnlyHidden,
          execWrite,
          learn: session.handwritten.has("learn"),
        }),
      },
    ),
  );

  const executor = createExecutor(env, props);
  if (config.mode === "exec") {
    if (selected.length) {
      registerExecTools(server, { tools: selected, executor, includeWrite: execWrite });
    }
  } else {
    registerGeneratedTools(server, listed, executor);
  }

  if (session.handwritten.has("search_documentation")) registerDocsTools(server);
  if (session.handwritten.has("learn")) registerLearnTool(server);
  const agentTools = new Set(
    ["start_agent_session", "get_agent_session"].filter((name) => session.handwritten.has(name)),
  );
  if (agentTools.size) registerKnockAgentTools(server, env, props, agentTools);

  advertiseJsonSchemas(
    server,
    new Map<string, JsonSchema>(listed.map((t) => [t.name, t.inputSchema])),
  );

  input.instrument?.(server);
  return { server, session };
}
