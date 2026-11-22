import type { RegisteredTool } from "./registry";
import type { SessionConfig } from "./session-config";

/** Above this, the instructions suggest exec mode. */
const LARGE_TOOLS_MODE_TOKENS = 50_000;

export function estimateTokens(tools: RegisteredTool[]): number {
  return Math.round(
    tools.reduce(
      (sum, t) =>
        sum +
        JSON.stringify({
          name: t.name,
          title: t.title,
          description: t.description,
          inputSchema: t.inputSchema,
        }).length,
      0,
    ) / 4,
  );
}

/**
 * Server instructions: what this connection exposes, anything ignored from
 * its URL, and how to change it.
 */
export function buildInstructions(input: {
  config: SessionConfig;
  warnings: string[];
  listed: RegisteredTool[];
  execOnlyHidden: RegisteredTool[];
  /** Exec mode only: whether exec_write is registered. */
  execWrite?: boolean;
  /** Whether the learn tool is registered. */
  learn?: boolean;
}): string {
  const { config, warnings, listed, execOnlyHidden } = input;
  const listedTokens = config.mode === "tools" ? estimateTokens(listed) : 0;
  const lines = [
    "Knock MCP server: tools for the Knock Management API (workflows, templates, commits, broadcasts and other account resources) and the public API (users, objects, tenants, messages, workflow triggers).",
    "",
    config.mode === "exec"
      ? `This connection is in exec mode: use exec_read${input.execWrite ? " (and exec_write for changes)" : ""} with search, info, schema and call to reach the Knock API tools.`
      : "This connection is in tools mode: each Knock API endpoint is its own tool.",
    `Toolsets: ${config.toolsets.join(", ") || "none"}.${config.readonly ? " Read-only: tools that change data are hidden." : ""}`,
  ];

  if (input.learn) {
    lines.push(
      "The learn tool has guides to working with Knock (workflows, broadcasts, guides, version control, debugging and more) and the full shapes of fields that tools trim. Read the relevant topic before building or changing those, and whenever a tool or field names one.",
    );
  }

  if (config.source === "v1_grant") {
    lines.push(
      "These settings come from this connection's original authorization. Add URL parameters to choose others.",
    );
  }

  const notes = [...warnings];
  if (listedTokens > LARGE_TOOLS_MODE_TOKENS) {
    notes.push(
      `These tools take roughly ${listedTokens.toLocaleString("en-US")} tokens to list. Consider mode=exec or fewer toolsets.`,
    );
  }
  if (execOnlyHidden.length) {
    notes.push(
      `Hidden in tools mode because their schemas are too large for some clients: ${execOnlyHidden.map((t) => t.name).join(", ")}. Use mode=exec to reach them.`,
    );
  }
  if (notes.length) lines.push("", ...notes.map((n) => `Note: ${n}`));

  lines.push(
    "",
    "To change what this connection exposes, edit its MCP URL and reconnect. Parameters: toolsets (comma-separated, or all), tools, exclude_tools, readonly (true or false), mode (tools or exec). Example: https://mcp.knock.app/mcp?toolsets=workflows,version_control&readonly=true",
  );
  return lines.join("\n");
}
