import type { JsonSchema } from "../registry/types";
import { loosen, loosenDefs, loosenPresentDefs, replaceRefUnions } from "./schema";
import { HINTS, type Overrides } from "./types";

const WORKFLOW_STEP =
  "A workflow step object; its fields depend on the step type. Call learn with topic \"workflow-steps\" for each type's schema, start from an existing workflow's steps (get_workflow), and check changes with validate_workflow before saving. For multi-step edits, prefer start_agent_session.";

const BROADCAST_STEP =
  "A broadcast step object (channel, branch, delay or random cohort step); its fields depend on the step type. Call learn with topic \"workflow-steps\" for each type's schema, start from an existing broadcast's steps (get_broadcast), and check changes with validate_broadcast before saving.";

const trimWorkflowSteps = (schema: Parameters<typeof loosenDefs>[0]) =>
  loosenDefs(schema, { WorkflowStep: WORKFLOW_STEP });

const trimBroadcastSteps = (schema: Parameters<typeof loosen>[0]) =>
  loosen(schema, "/properties/broadcast/properties/steps/items", BROADCAST_STEP);

const MESSAGE_TYPE_FIELD = {
  type: "object",
  additionalProperties: true,
  description:
    'A field: key, label, type (text, textarea, markdown, boolean, select, multi_select, number, color, image, url, button, json or list) and settings, which depend on the type. Call learn with topic "message-types" for every field type\'s schema.',
};

/** Conditions recur across workflows, steps, guides, goals and reusable requests. */
const CONDITION_DEFS: Record<string, string> = {
  Condition:
    'A condition: variable, operator and argument, e.g. {"variable": "recipient.plan", "operator": "equal_to", "argument": "pro"}. Call learn with topic "conditions" for every operator.',
  ConditionGroup:
    'A condition group: {"all": [conditions]} when every condition must be met, or {"any": [conditions or {"all": [...]} groups]} when one must. Call learn with topic "conditions" for the condition shape and every operator.',
};

/**
 * Runs on every Management API tool before its own override, so new
 * endpoints are trimmed too:
 * - message types and partials repeat an inline union of 13 field types
 *   (~10K characters), swapped for one loose field naming the message-types topic;
 * - Condition and ConditionGroup are loosened to point at the conditions topic.
 */
export function trimMapiSchema(schema: JsonSchema): JsonSchema {
  const fields = replaceRefUnions(
    schema,
    (name) => /^MessageType[A-Za-z]+Field$/.test(name),
    MESSAGE_TYPE_FIELD,
  );
  return loosenPresentDefs(fields, CONDITION_DEFS);
}

/**
 * Management API overrides, keyed by generated name.
 * Every write tool needs an entry with `annotations`: that entry is the
 * review that lets it ship. HINTS documents the reviewed classification.
 */
export const mapiOverrides: Overrides = {
  // Excluded until we decide agents should use it.
  create_feedback: { exclude: true },

  // Heavy schemas: trimmed for tools mode; exec mode serves the full schema.
  upsert_workflow: {
    description:
      "Create or update a workflow. Steps are passed as plain objects here: call learn with topic \"workflow-steps\" for each step type's schema, start from an existing workflow's steps (get_workflow), and run validate_workflow first. For multi-step edits prefer start_agent_session.",
    annotations: HINTS.overwrites,
    inputSchema: trimWorkflowSteps,
  },
  validate_workflow: { inputSchema: trimWorkflowSteps },
  upsert_broadcast: { annotations: HINTS.overwrites, inputSchema: trimBroadcastSteps },
  validate_broadcast: { inputSchema: trimBroadcastSteps },
  preview_template: {
    inputSchema: (schema) =>
      loosen(
        schema,
        "/properties/template",
        "The template content to preview, shaped like the template of a channel step for channel_type (e.g. an email template has subject and visual_blocks or html_body).",
      ),
  },

  // Renamed so it isn't mistaken for the public API's trigger_workflow.
  run_workflow: {
    name: "run_test_workflow",
    description:
      "Test-run a workflow's current version, including uncommitted changes, in an environment with the recipients (up to 5) and data you pass. The run is real: it sends to those recipients. To trigger a workflow from your application's point of view, use trigger_workflow.",
    annotations: HINTS.acts,
  },

  // Renamed so it isn't mistaken for send_broadcast, which sends to the whole audience.
  run_broadcast: {
    name: "run_test_broadcast",
    description:
      "Test-run the current version of a broadcast for one recipient without publishing or sending it. The run is real: it sends to that recipient unless settings.sandbox_mode is true. To send the broadcast to its audience, use send_broadcast.",
    annotations: HINTS.acts,
  },

  // Sends, runs, promotes, commits, discards.
  cancel_broadcast: { annotations: HINTS.acts },
  commit_all_changes: { annotations: HINTS.acts },
  discard_partial_changes: { annotations: HINTS.acts },
  discard_workflow_changes: { annotations: HINTS.acts },
  promote_all_commits: { annotations: HINTS.acts },
  promote_one_commit: { annotations: HINTS.acts },
  rebase_branch: { annotations: HINTS.acts },
  rehearse_source: { annotations: HINTS.acts },
  reset_preference_center: { annotations: HINTS.acts },
  run_warehouse_sync: { annotations: HINTS.acts },
  send_broadcast: { annotations: HINTS.acts },

  // Archive and delete.
  archive_asset: { annotations: HINTS.overwrites },
  archive_audience: { annotations: HINTS.overwrites },
  archive_goal: { annotations: HINTS.overwrites },
  archive_guide: { annotations: HINTS.overwrites },
  archive_partial: { annotations: HINTS.overwrites },
  archive_reusable_request: { annotations: HINTS.overwrites },
  archive_webhook: { annotations: HINTS.overwrites },
  archive_workflow: { annotations: HINTS.overwrites },
  delete_branch: { annotations: HINTS.overwrites },
  delete_channel_group: { annotations: HINTS.overwrites },
  delete_preference_category: { annotations: HINTS.overwrites },
  delete_tag: { annotations: HINTS.overwrites },
  delete_variable: { annotations: HINTS.overwrites },
  detach_goal: { annotations: HINTS.overwrites },
  remove_member: { annotations: HINTS.overwrites },

  // Activation changes what runs in an environment, so it counts as destructive.
  activate_guide: { annotations: HINTS.overwrites },
  activate_workflow: { annotations: HINTS.overwrites },

  // Reversible: restores or links without losing data.
  attach_goal: { annotations: HINTS.reversible },
  unarchive_guide: { annotations: HINTS.reversible },
  unarchive_partial: { annotations: HINTS.reversible },
  unarchive_reusable_request: { annotations: HINTS.reversible },
  unarchive_workflow: { annotations: HINTS.reversible },

  // Creates.
  clone_goal: { annotations: HINTS.creates },
  create_asset: { annotations: HINTS.creates },
  create_branch: { annotations: HINTS.creates },
  create_webhook: { annotations: HINTS.creates },
  request_asset_upload: { annotations: HINTS.creates },

  // Upserts and updates replace the stored resource.
  update_warehouse_sync_settings: { annotations: HINTS.overwrites },
  update_webhook: { annotations: HINTS.overwrites },
  upsert_audience: { annotations: HINTS.overwrites },
  upsert_channel_group: { annotations: HINTS.overwrites },
  upsert_email_layout: { annotations: HINTS.overwrites },
  upsert_environment_defaults: { annotations: HINTS.overwrites },
  upsert_goal: { annotations: HINTS.overwrites },
  upsert_guide: { annotations: HINTS.overwrites },
  upsert_message_type: { annotations: HINTS.overwrites },
  upsert_partial: { annotations: HINTS.overwrites },
  upsert_preference_category: { annotations: HINTS.overwrites },
  upsert_preference_center: { annotations: HINTS.overwrites },
  upsert_reusable_request: { annotations: HINTS.overwrites },
  upsert_schema: { annotations: HINTS.overwrites },
  upsert_source: { annotations: HINTS.overwrites },
  upsert_tag: { annotations: HINTS.overwrites },
  upsert_translation: { annotations: HINTS.overwrites },
  upsert_variable: { annotations: HINTS.overwrites },
  upsert_warehouse_sync: { annotations: HINTS.overwrites },
};
