import type { McpServer } from "@modelcontextprotocol/server";
import { describe, expect, it, vi } from "vitest";

import type { Props } from "../types";
import { registerKnockAgentTools } from "./knock-agent-tools";

function startDescription(props: Partial<Props>): string {
  const registerTool = vi.fn();
  const server = {
    registerTool,
    server: { registerCapabilities: vi.fn(), setRequestHandler: vi.fn() },
  };
  registerKnockAgentTools(server as unknown as McpServer, {} as Env, props as Props);
  const start = registerTool.mock.calls.find(([name]) => name === "start_agent_session");
  return start?.[1].description as string;
}

describe("registerKnockAgentTools", () => {
  it("tells a read-only session that the agent runs in Ask mode", () => {
    expect(startDescription({ readOnlyTools: true })).toContain("runs in Ask mode");
    expect(startDescription({})).not.toContain("runs in Ask mode");
  });
});
