import { describe, expect, it, vi } from "vitest";

import { getRegistry } from "../registry";
import { accountSlugLookup, dashboardPath } from "./dashboard-links";

const tool = (name: string) => {
  const found = getRegistry().byName.get(name);
  if (!found) throw new Error(`no tool ${name}`);
  return found;
};

describe("dashboardPath", () => {
  it("links a resource, wrapped or not, in the environment it came from", () => {
    expect(
      dashboardPath(
        tool("upsert_workflow"),
        { workflow_key: "w" },
        {
          workflow: { key: "new comment", environment: "development" },
        },
      ),
    ).toBe("development/workflows/new%20comment");
    expect(
      dashboardPath(tool("get_email_layout"), { environment: "production" }, { key: "default" }),
    ).toBe("production/layouts/default");
  });

  it("links a list to its section, preferring the branch the call asked for", () => {
    expect(
      dashboardPath(
        tool("list_guides"),
        { environment: "development", branch: "spring" },
        {
          entries: [],
        },
      ),
    ).toBe("spring/guides");
    expect(dashboardPath(tool("list_commits"), {}, { entries: [{ environment: "staging" }] })).toBe(
      "staging/commits",
    );
  });

  it("has no link for validation results, unknown environments or pages the dashboard lacks", () => {
    expect(
      dashboardPath(
        tool("validate_workflow"),
        {},
        { workflow: { key: "w", environment: "development" } },
      ),
    ).toBeUndefined();
    expect(dashboardPath(tool("list_workflows"), {}, { entries: [] })).toBeUndefined();
    expect(
      dashboardPath(tool("list_webhooks"), { environment: "development" }, { entries: [] }),
    ).toBeUndefined();
  });

  it("links public API users, objects, tenants and messages only when the environment is known", () => {
    expect(
      dashboardPath(
        tool("get_object"),
        { collection: "projects", id: "p/1", environment: "development" },
        {},
      ),
    ).toBe("development/objects/projects/p%2F1");
    expect(dashboardPath(tool("get_user"), { user_id: "u1" }, { id: "u1" })).toBeUndefined();
    expect(
      dashboardPath(tool("delete_user"), { user_id: "u1", environment: "development" }, {}),
    ).toBeUndefined();
  });
});

describe("accountSlugLookup", () => {
  it("shares one lookup and retries after a failure", async () => {
    const whoami = vi
      .fn()
      .mockResolvedValueOnce(new Response("down", { status: 503 }))
      .mockResolvedValue(Response.json({ account_slug: "acme" }));
    const slug = accountSlugLookup(whoami);

    expect(await slug()).toBeUndefined();
    expect(await Promise.all([slug(), slug()])).toEqual(["acme", "acme"]);
    expect(await slug()).toBe("acme");
    expect(whoami).toHaveBeenCalledTimes(2);
  });
});
