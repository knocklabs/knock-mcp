import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import * as Sentry from "@sentry/cloudflare";
import { z } from "zod";

import { readBody, truncateResponse } from "../http/response";

const DOCS_SEARCH_URL = "https://docs.knock.app/api/search";

/** Ported from @knocklabs/agent-toolkit's searchDocumentation, keeping its tool name. */
export function registerDocsTools(server: McpServer): void {
  server.registerTool(
    "search_documentation",
    {
      title: "Search Knock documentation",
      description:
        "Search the Knock documentation and guides. Use it for concepts, payload shapes and setup steps that the API tool schemas don't explain.",
      inputSchema: {
        query: z.string().min(1).describe("What to search the documentation for"),
      },
      annotations: {
        title: "Search Knock documentation",
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ query }) => {
      Sentry.setTag("knock.tool", "search_documentation");
      const response = await fetch(DOCS_SEARCH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const body = await readBody(response);
      if (!response.ok) {
        return {
          content: [
            { type: "text" as const, text: `Documentation search failed with ${response.status}` },
          ],
          isError: true,
        };
      }
      return { content: [{ type: "text" as const, text: truncateResponse(body) }] };
    },
  );
}
