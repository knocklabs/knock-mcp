import { tools as apiTools } from "../generated/api";
import { tools as mapiTools } from "../generated/mapi";
import { apiOverrides } from "../overrides/api";
import { mapiOverrides } from "../overrides/mapi";
import { TOOLSET_KEYS, toolsetForTag } from "../overrides/toolsets";
import type { Overrides } from "../overrides/types";
import { HANDWRITTEN_TOOLS } from "../tools/handwritten";
import type {
  ApiId,
  ArgMap,
  GeneratedTool,
  HttpMethod,
  JsonSchema,
  ToolAnnotations,
} from "./types";

export type { ApiId, GeneratedTool, JsonSchema, ToolAnnotations } from "./types";

/**
 * Claude web and desktop drop any tool whose input schema reaches this many
 * characters (per PostHog's server code; Phase 0 verifies it). Tools at or
 * over it are exec-only: tools mode doesn't list them.
 */
export const INPUT_SCHEMA_CHAR_LIMIT = 16_384;

export const MAX_TOOL_NAME_LENGTH = 55;
const TOOL_NAME_PATTERN = /^[a-zA-Z0-9_-]+$/;

/** A generated tool with its override merged in. */
export interface RegisteredTool {
  name: string;
  /** The generated name, which overrides are keyed by. */
  generatedName: string;
  api: ApiId;
  operationId: string;
  method: HttpMethod;
  path: string;
  title: string;
  description: string;
  toolset: string;
  annotations: ToolAnnotations;
  /** What tools mode advertises and what arguments are validated against. */
  inputSchema: JsonSchema;
  /** The untrimmed generated schema, served in pieces by exec mode. */
  fullInputSchema: JsonSchema;
  args: ArgMap;
  schemaChars: number;
  execOnly: boolean;
}

export interface SkippedTool {
  api: ApiId;
  name: string;
  reason: string;
}

export interface Registry {
  tools: RegisteredTool[];
  byName: Map<string, RegisteredTool>;
  skipped: SkippedTool[];
}

export interface RegistrySource {
  api: ApiId;
  tools: GeneratedTool[];
  overrides: Overrides;
}

export function assertToolName(name: string, where: string): void {
  if (name.length > MAX_TOOL_NAME_LENGTH) {
    throw new Error(`${where}: tool name ${name} is over ${MAX_TOOL_NAME_LENGTH} characters`);
  }
  if (!TOOL_NAME_PATTERN.test(name)) {
    throw new Error(`${where}: tool name ${name} has characters outside [a-zA-Z0-9_-]`);
  }
}

/**
 * Merges generated tools with their overrides. Throws on anything a reviewer
 * must fix: an override for a tool that no longer exists, a bad or duplicate
 * name, or an unknown toolset.
 */
export function buildRegistry(sources: RegistrySource[], reservedNames: string[] = []): Registry {
  const tools: RegisteredTool[] = [];
  const skipped: SkippedTool[] = [];
  const owners = new Map<string, string>(reservedNames.map((name) => [name, "hand-written tools"]));

  for (const { api, tools: generated, overrides } of sources) {
    const generatedNames = new Set(generated.map((t) => t.name));
    for (const key of Object.keys(overrides)) {
      if (!generatedNames.has(key)) {
        throw new Error(
          `src/overrides/${api}.ts overrides ${key}, which the ${api} spec no longer generates`,
        );
      }
    }

    for (const tool of generated) {
      const override = overrides[tool.name] ?? {};
      if (override.exclude) {
        skipped.push({ api, name: tool.name, reason: "Excluded by override" });
        continue;
      }
      if (!tool.annotations.readOnlyHint && !override.annotations) {
        skipped.push({ api, name: tool.name, reason: "Write tool without a reviewed override" });
        continue;
      }

      const name = override.name ?? tool.name;
      assertToolName(name, `${api}.${tool.operationId}`);
      const owner = owners.get(name);
      if (owner)
        throw new Error(
          `Tool name ${name} is used by both ${owner} and ${api}.${tool.operationId}`,
        );
      owners.set(name, `${api}.${tool.operationId}`);

      const toolset = override.toolset ?? toolsetForTag(api, tool.tag);
      if (!TOOLSET_KEYS.has(toolset)) throw new Error(`${name}: unknown toolset ${toolset}`);

      const inputSchema = override.inputSchema
        ? override.inputSchema(tool.inputSchema)
        : tool.inputSchema;
      const schemaChars = JSON.stringify(inputSchema).length;

      tools.push({
        name,
        generatedName: tool.name,
        api,
        operationId: tool.operationId,
        method: tool.method as HttpMethod,
        path: tool.path,
        title: tool.title,
        description: override.description ?? tool.description,
        toolset,
        annotations: { ...tool.annotations, ...override.annotations },
        inputSchema,
        fullInputSchema: tool.inputSchema,
        args: tool.args,
        schemaChars,
        execOnly: schemaChars >= INPUT_SCHEMA_CHAR_LIMIT,
      });
    }
  }

  tools.sort((a, b) => a.name.localeCompare(b.name));
  return { tools, byName: new Map(tools.map((t) => [t.name, t])), skipped };
}

/** Names of the hand-written tools in src/tools/, reserved so generated names can't take them. */
export const HANDWRITTEN_TOOL_NAMES = [
  ...HANDWRITTEN_TOOLS.map((tool) => tool.name),
  "exec_read",
  "exec_write",
];

let defaultRegistry: Registry | undefined;

/** The registry built from src/generated and src/overrides, built once per isolate. */
export function getRegistry(): Registry {
  defaultRegistry ??= buildRegistry(
    [
      { api: "mapi", tools: mapiTools, overrides: mapiOverrides },
      { api: "api", tools: apiTools, overrides: apiOverrides },
    ],
    HANDWRITTEN_TOOL_NAMES,
  );
  return defaultRegistry;
}
