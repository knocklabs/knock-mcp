import { describe, expect, it } from "vitest";

import { normalizeName, resolveName, similarNames } from "./names";

describe("normalizeName / resolveName", () => {
  it("treats hyphens, underscores and case as the same", () => {
    expect(normalizeName("List-Workflows")).toBe("list_workflows");
    expect(resolveName("list-workflows", ["get_workflow", "list_workflows"])).toBe(
      "list_workflows",
    );
    expect(resolveName("email_layouts", ["email-layouts"])).toBe("email-layouts");
    expect(resolveName("list_workflow", ["list_workflows"])).toBeUndefined();
  });
});

describe("similarNames", () => {
  const names = ["list_workflows", "get_workflow", "list_workflow_recipient_runs", "delete_user"];

  it("catches typos, plurals and reordered words, closest first", () => {
    expect(similarNames("list_workflow", names)[0]).toBe("list_workflows");
    expect(similarNames("workflow_list", names)).toEqual(["list_workflows"]);
    expect(similarNames("listworkflows", names)).toEqual(["list_workflows"]);
    expect(similarNames("get-workflows", names)[0]).toBe("get_workflow");
  });

  it("leaves out the exact name and unrelated names", () => {
    expect(similarNames("list-workflows", names)).not.toContain("list_workflows");
    expect(similarNames("send_broadcast", names)).toEqual([]);
  });
});
