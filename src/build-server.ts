import { McpServer } from "@modelcontextprotocol/server";
import * as Sentry from "@sentry/cloudflare";

import type { FeedbackReport } from "@posthog/mcp";

import { KNOCK_AGENT_TOOL_NAMES, registerKnockAgentTools } from "./agent/knock-agent-tools";
import { knockFeedbackSender, registerFeedbackTool } from "./feedback";
import { skills as learnSkills } from "./generated/skills";
import { ApiKeyCache } from "./http/api-keys";
import { ConfirmationSigner } from "./http/confirmations";
import { accountSlugLookup } from "./http/dashboard-links";
import { IsolateCache } from "./http/isolate-cache";
import { sendRequest, type ExecutorContext } from "./http/executor";
import { buildKnockMcpClientHeaders } from "./knock-client-user-agent";
import {
  getKnockApiBaseUrl,
  getKnockControlBaseUrl,
  getKnockDashboardBaseUrl,
} from "./knock-control-url";
import { KNOCK_MCP_SERVER_VERSION } from "./mcp-server-version";
import { getRegistry, type JsonSchema, type Registry, type RegisteredTool } from "./registry";
import { resolveSessionConfig, selectTools, type SessionConfig } from "./session-config";
import { buildInstructions } from "./session-instructions";
import { confirmationCaller, credentialKey, resolveKnockAccessToken } from "./session-auth";
import { registerDocsTools } from "./tools/docs";
import { execToolNames, registerExecTools } from "./tools/exec";
import { registerLearnResources, registerLearnTool } from "./tools/learn";
import { registerSkillsExtension } from "./tools/skills-extension";
import { registerSchemaLookupTool } from "./tools/schema-lookup";
import { advertiseJsonSchemas, registerGeneratedTools } from "./tools/generated";
import { HANDWRITTEN_TOOLS } from "./tools/handwritten";
import { installRedirects, whereIsMessage } from "./tools/redirects";
import { publicMcpOrigin } from "./site-forwarding";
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

/** Works out which tools a session gets from its props (URL settings and its consent grant). */
function resolveSessionTools(props: Props, registry: Registry = getRegistry()): SessionTools {
  const config = resolveSessionConfig(props);
  const handwritten = HANDWRITTEN_TOOLS.map((tool) => ({ ...tool, generated: undefined }));
  // A <name>_prepare tool follows the tool it prepares, so settings select (or hide) them together.
  const generated = registry.tools
    .filter((tool) => !tool.prepares)
    .map((tool) => ({ ...tool, generated: tool }));
  const { config: selection, warnings: prepareWarnings } = withPrepareNames(config, registry);
  const { tools: chosen, warnings } = selectTools([...generated, ...handwritten], selection);

  const targets = chosen.flatMap((t) => (t.generated ? [t.generated] : []));
  const chosenNames = new Set(targets.map((t) => t.name));
  const prepares = registry.tools.filter((t) => t.prepares && chosenNames.has(t.prepares));
  const selected = [...targets, ...prepares].sort((a, b) => a.name.localeCompare(b.name));
  const exec = config.mode === "exec";
  return {
    config,
    warnings: [...config.warnings, ...prepareWarnings, ...warnings],
    selected,
    listed: exec ? [] : selected.filter((t) => !t.execOnly),
    execOnlyHidden: exec ? [] : selected.filter((t) => t.execOnly),
    handwritten: withAgentPolling(
      new Set<string>(chosen.filter((t) => !t.generated).map((t) => t.name)),
      config,
    ),
  };
}

/**
 * `<name>_prepare` tools aren't selected on their own: they follow their tool.
 * In exclude_tools one hides its tool too, since that tool can't run without
 * it; in tools it selects nothing, and the warning names the tool to ask for.
 */
function withPrepareNames(
  config: SessionConfig,
  registry: Registry,
): { config: SessionConfig; warnings: string[] } {
  const target = (name: string) => registry.byName.get(name)?.prepares;
  const warnings: string[] = [];
  const named = config.tools.filter((name) => target(name));
  if (named.length) {
    warnings.push(
      `Ignored ${named.join(", ")} in tools: a _prepare tool comes with the tool it prepares, so name ${named.map(target).join(", ")} instead`,
    );
  }
  if (!named.length && !config.excludeTools.some((name) => target(name))) {
    return { config, warnings };
  }
  return {
    config: {
      ...config,
      tools: config.tools.filter((name) => !target(name)),
      excludeTools: [...new Set(config.excludeTools.map((name) => target(name) ?? name))],
    },
    warnings,
  };
}

/**
 * A tool that starts an agent run brings the ones that poll and stop it,
 * unless the URL excludes them: `tools=analytics_query` alone still works.
 */
function withAgentPolling(handwritten: Set<string>, config: SessionConfig): Set<string> {
  const starts = handwritten.has("start_agent_session") || handwritten.has("analytics_query");
  for (const name of ["get_agent_session", "stop_agent_session"]) {
    if (starts && !config.excludeTools.includes(name)) handwritten.add(name);
  }
  return handwritten;
}

/** What an isolate keeps between requests, each value under the credential it belongs to. */
export interface IsolateCaches {
  apiKeys: IsolateCache<string>;
  accountSlugs: IsolateCache<string>;
}

export function createIsolateCaches(): IsolateCaches {
  return { apiKeys: new IsolateCache(), accountSlugs: new IsolateCache() };
}

const isolateCaches = createIsolateCaches();

function createExecutor(env: Env, props: Props, caches: IsolateCaches): ExecutorContext {
  const ownKey = () => credentialKey(props);
  const controlBaseUrl = getKnockControlBaseUrl(env, props.site);
  const clientHeaders = buildKnockMcpClientHeaders(props.clientApplication);
  const mapiHeaders = async () => ({
    ...clientHeaders,
    Authorization: `Bearer ${await resolveKnockAccessToken(env, props)}`,
    "x-knock-client-id": props.clientId,
  });
  const executor: ExecutorContext = {
    controlBaseUrl,
    apiBaseUrl: getKnockApiBaseUrl(env, props.site),
    mapiHeaders,
    clientHeaders,
    apiKeys: new ApiKeyCache({
      controlBaseUrl,
      mapiHeaders,
      shared: { cache: caches.apiKeys, credentialKey: ownKey },
    }),
    confirmations: new ConfirmationSigner({
      signingKey: env.CONFIRMATION_SIGNING_KEY,
      caller: () => confirmationCaller(props),
    }),
  };
  const dashboardUrl = getKnockDashboardBaseUrl(env, props.site);
  if (dashboardUrl) {
    const known = props.accountSlug;
    executor.dashboard = {
      base: dashboardUrl,
      accountSlug: known
        ? async () => known
        : accountSlugLookup(
            () => sendRequest(executor, { api: "mapi", method: "GET", url: "/v1/whoami" }),
            { cache: caches.accountSlugs, credentialKey: ownKey },
          ),
    };
  }
  return executor;
}

/** What the analytics instrumentation can use from the session. */
export interface InstrumentHooks {
  /** Sends a send_feedback report to Knock's feedback endpoint with the session's credentials. */
  sendFeedback: (report: FeedbackReport) => Promise<string | undefined>;
}

/** What the instrumentation added; without it the session serves its own send_feedback. */
export interface Instrumented {
  /** The instrumentation serves send_feedback (PostHog's collectFeedback). */
  collectsFeedback: boolean;
}

/**
 * Builds the MCP server for one request: generated tools (tools mode) or
 * exec (or exec_read / exec_write with split_writes) in exec mode, plus the hand-written tools the
 * session's settings select. `instrument` runs last so analytics wraps the
 * final handlers.
 */
export function buildKnockServer(input: {
  env: Env;
  props: Props;
  instrument?: (server: McpServer, hooks: InstrumentHooks) => Instrumented | void;
  registry?: Registry;
  /** Tests pass their own; by default every request in the isolate shares one set. */
  caches?: IsolateCaches;
}): { server: McpServer; session: SessionTools } {
  const { env, props } = input;
  const registry = input.registry ?? getRegistry();
  const session = resolveSessionTools(props, registry);
  const { config, listed, selected } = session;
  const execCanWrite = selected.some((t) => !t.annotations.readOnlyHint);
  // The exec tools this session registers: none in tools mode, `exec`, or exec_read (+ exec_write).
  const execTools =
    config.mode === "exec" && selected.length
      ? execToolNames(config.splitWrites, execCanWrite)
      : [];
  // Tools mode lists summarized schemas for a few large tools; get_tool_schema serves them whole.
  const schemaLookup = listed.some((t) => t.summarizedFields?.length);

  Sentry.setTag("knock.mode", config.mode);
  Sentry.setTag("knock.config_source", config.source);
  Sentry.setTag("knock.readonly", String(config.readonly));

  const server = Sentry.wrapMcpServerWithSentry(
    new McpServer(
      { name: "Knock", version: KNOCK_MCP_SERVER_VERSION },
      {
        // Neither list can change during a connection, so clients needn't listen for changes.
        capabilities: {
          tools: { listChanged: false },
          ...(session.handwritten.has("learn") ? { resources: { listChanged: false } } : {}),
        },
        instructions: buildInstructions({
          config,
          warnings: session.warnings,
          listed,
          execOnlyHidden: session.execOnlyHidden,
          execTools,
          schemaLookup,
          learn: session.handwritten.has("learn"),
          dashboardLinks: Boolean(getKnockDashboardBaseUrl(env, props.site)),
          mcpOrigin: publicMcpOrigin(env),
        }),
      },
    ),
  );

  const executor = createExecutor(env, props, input.caches ?? isolateCaches);
  if (session.handwritten.has("learn")) {
    executor.learnTopics = new Set(learnSkills.map((skill) => skill.name));
  }
  const redirectSession = { ...session, execTools };
  const whereIs = (name: string) => whereIsMessage(name, redirectSession, registry.byName);
  if (config.mode === "exec") {
    if (selected.length) {
      registerExecTools(server, {
        tools: selected,
        executor,
        canWrite: execCanWrite,
        split: config.splitWrites,
        whereIs,
      });
    }
  } else {
    registerGeneratedTools(server, listed, executor);
    if (schemaLookup) registerSchemaLookupTool(server, listed);
  }

  if (session.handwritten.has("search_documentation")) registerDocsTools(server);
  if (session.handwritten.has("learn")) {
    registerLearnTool(server);
    registerLearnResources(server);
    registerSkillsExtension(server);
  }
  const agentTools = new Set(
    KNOCK_AGENT_TOOL_NAMES.filter((name) => session.handwritten.has(name)),
  );
  if (agentTools.size) registerKnockAgentTools(server, env, props, agentTools);

  advertiseJsonSchemas(
    server,
    new Map<string, JsonSchema>(listed.map((t) => [t.name, t.inputSchema])),
  );

  installRedirects(server, whereIs);

  const sendFeedback = knockFeedbackSender(executor);
  const instrumented = input.instrument?.(server, { sendFeedback });
  // Registered after instrumentation, so it only exists when PostHog doesn't serve the tool.
  if (!instrumented?.collectsFeedback) registerFeedbackTool(server, sendFeedback);
  return { server, session };
}
