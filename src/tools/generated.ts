import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ListToolsRequestSchema, type ListToolsResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

import { executeTool, type ExecutorContext } from "../http/executor";
import type { JsonSchema, RegisteredTool } from "../registry";

/**
 * Registers generated tools for tools mode. The SDK only takes zod schemas,
 * so each tool registers with a pass-through schema (arguments are validated
 * against the real JSON Schema in the executor) and `advertiseJsonSchemas`
 * swaps the real schemas into `tools/list`. Registering through the SDK keeps
 * the Sentry and PostHog per-tool instrumentation.
 */
export function registerGeneratedTools(
  server: McpServer,
  tools: RegisteredTool[],
  executor: ExecutorContext,
): void {
  for (const tool of tools) {
    server.registerTool(
      tool.name,
      {
        title: tool.title,
        description: tool.description,
        inputSchema: z.looseObject({}),
        // Claude Connectors Directory checks annotations.title (not only top-level title).
        annotations: { title: tool.title, ...tool.annotations },
      },
      (args: unknown) => executeTool(tool, args, executor),
    );
  }
}

type ListHandler = (request: unknown, extra: unknown) => Promise<ListToolsResult>;

/**
 * Replaces the pass-through schemas in `tools/list` with each generated
 * tool's JSON Schema. Call after every tool is registered.
 */
export function advertiseJsonSchemas(server: McpServer, schemas: Map<string, JsonSchema>): void {
  if (!schemas.size) return;
  // The SDK installs its tools/list handler on first registerTool; wrap it rather than re-implementing it.
  const handlers = (server.server as unknown as { _requestHandlers: Map<string, ListHandler> })
    ._requestHandlers;
  const inner = handlers.get("tools/list");
  if (!inner) throw new Error("advertiseJsonSchemas: no tools/list handler; register tools first");

  server.server.setRequestHandler(ListToolsRequestSchema, async (request, extra) => {
    const result = await inner(request, extra);
    return {
      ...result,
      tools: result.tools.map((tool) => {
        const schema = schemas.get(tool.name);
        return schema
          ? { ...tool, inputSchema: schema as ListToolsResult["tools"][number]["inputSchema"] }
          : tool;
      }),
    };
  });
}
