import * as Sentry from "@sentry/cloudflare";
import { z } from "zod";

import { truncateResponse } from "../http/truncate";
import { handwritten, type HandwrittenTool } from "./types";

export const DOCS_TOOLSET = "docs";
const DOCS_SEARCH_URL = "https://docs.knock.app/api/search";

/** Searches docs.knock.app. Ported from @knocklabs/agent-toolkit; neither spec has it. */
export const searchDocumentationTool: HandwrittenTool = handwritten({
  name: "search_documentation",
  toolset: DOCS_TOOLSET,
  title: "Search documentation",
  description:
    "Search the Knock documentation, including guides, concepts and the API reference. Returns matching pages with their URLs.",
  schema: z.object({
    query: z.string().min(1).max(500).describe("What to search the documentation for"),
  }),
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  run: async ({ query }) => {
    Sentry.setTag("knock.tool", "search_documentation");
    const response = await fetch(DOCS_SEARCH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query }),
    });
    const text = await response.text();
    if (!response.ok) {
      return {
        content: [{ type: "text", text: `Documentation search failed (HTTP ${response.status}).` }],
        isError: true,
      };
    }
    let body: unknown = text;
    try {
      body = JSON.parse(text);
    } catch {
      // Not JSON; return the text as it came.
    }
    return { content: [{ type: "text", text: truncateResponse(body) }] };
  },
});
