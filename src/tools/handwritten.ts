/** Hand-written tools that the toolsets and readonly settings apply to (exec tools follow `mode`). */
export const HANDWRITTEN_TOOLS = [
  { name: "search_documentation", toolset: "docs", annotations: { readOnlyHint: true } },
  { name: "start_knock_agent", toolset: "agent", annotations: { readOnlyHint: false } },
  { name: "get_knock_agent", toolset: "agent", annotations: { readOnlyHint: true } },
] as const;

export type HandwrittenToolName = (typeof HANDWRITTEN_TOOLS)[number]["name"];
