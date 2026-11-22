import { describe, expect, it } from "vitest";

import { deriveAnnotations, toSnakeCase } from "../../scripts/generate-tools";

describe("toSnakeCase", () => {
  it.each([
    ["listWorkflows", "list_workflows"],
    ["getWhoami", "get_whoami"],
    ["msTeamsProviderRevokeAccess", "ms_teams_provider_revoke_access"],
    ["getAPIKey", "get_api_key"],
    ["bulkDeleteUsers", "bulk_delete_users"],
  ])("%s → %s", (operationId, expected) => {
    expect(toSnakeCase(operationId)).toBe(expected);
  });
});

describe("deriveAnnotations", () => {
  const hints = (method: string, path: string, name: string) => {
    const { readOnlyHint, destructiveHint, idempotentHint } = deriveAnnotations(method, path, name);
    return { readOnlyHint, destructiveHint, idempotentHint };
  };

  it("treats GET, validate and preview as read-only", () => {
    expect(hints("GET", "/v1/workflows", "list_workflows")).toEqual({
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
    });
    expect(hints("PUT", "/v1/workflows/{key}/validate", "validate_workflow").readOnlyHint).toBe(
      true,
    );
    expect(hints("POST", "/v1/templates/preview", "preview_template").readOnlyHint).toBe(true);
  });

  it("treats action verbs as destructive and not idempotent, whatever the method", () => {
    for (const name of [
      "run_workflow",
      "send_broadcast",
      "promote_all_commits",
      "trigger_workflow",
      "bulk_delete_users",
    ]) {
      expect(hints("PUT", "/v1/x", name)).toEqual({
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
      });
    }
  });

  it("treats DELETE and PUT as destructive but idempotent", () => {
    expect(hints("DELETE", "/v1/workflows/{key}", "archive_workflow")).toEqual({
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
    });
    expect(hints("PUT", "/v1/workflows/{key}", "upsert_workflow").idempotentHint).toBe(true);
  });

  it("treats POST create and add as non-destructive, and any other write as destructive", () => {
    expect(hints("POST", "/v1/webhooks", "create_webhook")).toEqual({
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
    });
    expect(hints("POST", "/v1/goals/{key}/clone", "clone_goal").destructiveHint).toBe(true);
  });

  it("always sets openWorldHint", () => {
    expect(deriveAnnotations("GET", "/v1/x", "get_x").openWorldHint).toBe(true);
  });
});
