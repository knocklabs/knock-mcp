import { describe, expect, it } from "vitest";

import type { Props } from "../types";
import { knockAgentTools } from "./knock-agent-tools";

function startDescription(props: Partial<Props>): string {
  const start = knockAgentTools({} as Env, props as Props).find(
    (t) => t.name === "start_knock_agent",
  );
  return start?.description as string;
}

describe("knockAgentTools", () => {
  it("tells a read-only session that the agent runs in Ask mode", () => {
    expect(startDescription({ readOnlyGrant: true })).toContain("runs in Ask mode");
    expect(startDescription({})).not.toContain("runs in Ask mode");
  });

  it("puts every agent tool in the agent toolset", () => {
    expect(knockAgentTools({} as Env, {} as Props).map((t) => [t.name, t.toolset])).toEqual([
      ["start_knock_agent", "agent"],
      ["get_knock_agent", "agent"],
      ["stop_knock_agent", "agent"],
    ]);
  });
});
