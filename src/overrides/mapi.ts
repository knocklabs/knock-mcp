/**
 * Management API overrides, keyed by generated tool name.
 *
 * Every write tool needs an entry that sets `annotations`, or it isn't listed:
 * that entry is the review of its hints. Read tools need an entry only to
 * change something.
 */
import { ACTION, CREATE, DELETE, READ, STATE, UPSERT, loosen, type ToolOverride } from "./helpers";

const STEPS_HINT =
  "Each step is an object with a `type` (channel, delay, batch, branch, fetch, throttle, trigger_workflow, wait_for_event, ai_agent and so on) and a `ref`; channel steps carry `channel_key` and `template`. See https://docs.knock.app/mapi-reference/workflows/schemas/workflow_step, or ask start_knock_agent to author steps for you. validate_workflow checks a definition without saving it.";

const BROADCAST_STEPS_HINT = STEPS_HINT.replace("validate_workflow", "validate_broadcast");

const TEMPLATE_HINT =
  "The template for the channel type, such as an email template with `subject` and `html_body` or `visual_blocks`. See https://docs.knock.app/mapi-reference/templates.";

const loosenWorkflowSteps = (s: Parameters<typeof loosen>[0]) =>
  loosen(s, "/$defs/WorkflowRequest/properties/steps/items", STEPS_HINT);
const loosenBroadcastSteps = (s: Parameters<typeof loosen>[0]) =>
  loosen(s, "/$defs/BroadcastRequest/properties/steps/items", BROADCAST_STEPS_HINT);

export const mapiOverrides: Record<string, ToolOverride> = {
  // Workflows
  upsert_workflow: {
    annotations: UPSERT,
    description:
      "Create or update a workflow. For multi-step edits, prefer start_knock_agent. Call validate_workflow first to check a definition without saving it.",
    inputSchema: loosenWorkflowSteps,
  },
  validate_workflow: { inputSchema: loosenWorkflowSteps },
  archive_workflow: { annotations: DELETE },
  unarchive_workflow: { annotations: STATE },
  activate_workflow: { annotations: UPSERT },
  discard_workflow_changes: { annotations: ACTION },
  run_workflow: {
    name: "run_test_workflow",
    annotations: ACTION,
    description:
      "Test-run a workflow in an environment, as the workflow test runner in the dashboard does. To trigger a workflow for real, use trigger_workflow.",
  },
  upsert_goal: { annotations: UPSERT },
  archive_goal: { annotations: DELETE },
  attach_goal: { annotations: UPSERT },
  detach_goal: { annotations: DELETE },
  clone_goal: { annotations: CREATE },
  upsert_reusable_request: { annotations: UPSERT },
  archive_reusable_request: { annotations: DELETE },
  unarchive_reusable_request: { annotations: STATE },
  discard_reusable_request_changes: { annotations: ACTION },

  // Broadcasts
  upsert_broadcast: {
    annotations: UPSERT,
    description:
      "Create or update a broadcast. Call validate_broadcast first to check a definition without saving it. Saving never sends; use send_broadcast for that.",
    inputSchema: loosenBroadcastSteps,
  },
  validate_broadcast: { inputSchema: loosenBroadcastSteps },
  archive_broadcast: { annotations: DELETE },
  unarchive_broadcast: { annotations: STATE },
  cancel_broadcast: { annotations: ACTION },
  run_broadcast: { annotations: ACTION },
  send_broadcast: { annotations: ACTION },

  // Audiences
  upsert_audience: { annotations: UPSERT },
  archive_audience: { annotations: DELETE },
  discard_audience_changes: { annotations: ACTION },

  // Guides and message types
  upsert_guide: { annotations: UPSERT },
  archive_guide: { annotations: DELETE },
  unarchive_guide: { annotations: STATE },
  activate_guide: { annotations: UPSERT },
  discard_guide_changes: { annotations: ACTION },
  update_guide_group: { annotations: UPSERT },
  upsert_message_type: { annotations: UPSERT },

  // Templates
  preview_template: {
    inputSchema: (s) => loosen(s, "/properties/template", TEMPLATE_HINT),
  },
  upsert_partial: { annotations: UPSERT },
  archive_partial: { annotations: DELETE },
  unarchive_partial: { annotations: STATE },
  discard_partial_changes: { annotations: ACTION },
  upsert_email_layout: { annotations: UPSERT },
  upsert_translation: { annotations: UPSERT },
  create_asset: { annotations: CREATE },
  request_asset_upload: { annotations: CREATE },
  archive_asset: { annotations: DELETE },

  // Commits, branches, environments, variables
  commit_all_changes: { annotations: ACTION },
  promote_all_commits: { annotations: ACTION },
  promote_one_commit: { annotations: ACTION },
  revert_commit: { annotations: ACTION },
  create_branch: { annotations: CREATE },
  rebase_branch: { annotations: ACTION },
  delete_branch: { annotations: DELETE },
  create_environment: { annotations: CREATE },
  update_environment: { annotations: UPSERT },
  delete_environment: { annotations: DELETE },
  upsert_environment_defaults: { annotations: UPSERT },
  upsert_variable: { annotations: UPSERT },
  delete_variable: { annotations: DELETE },

  // Channels
  upsert_channel_group: { annotations: UPSERT },
  delete_channel_group: { annotations: DELETE },

  // Data sources
  upsert_source: { annotations: UPSERT },
  delete_source: { annotations: DELETE },
  // Runs a payload through the source's pipeline without storing anything.
  rehearse_source: { annotations: READ },
  upsert_warehouse: { annotations: UPSERT },
  archive_warehouse: { annotations: DELETE },
  // Records the result of the test on the warehouse; changes nothing else.
  test_warehouse_connection: { annotations: STATE },
  upsert_warehouse_sync: { annotations: UPSERT },
  archive_warehouse_sync: { annotations: DELETE },
  update_warehouse_sync_settings: { annotations: UPSERT },
  run_warehouse_sync: { annotations: ACTION },
  retry_warehouse_sync_delivery: { annotations: ACTION },
  upsert_schema: { annotations: UPSERT },

  // Preference settings
  upsert_preference_center: { annotations: UPSERT },
  reset_preference_center: { annotations: ACTION },
  upsert_preference_category: { annotations: UPSERT },
  delete_preference_category: { annotations: DELETE },

  // Account
  create_webhook: { annotations: CREATE },
  update_webhook: { annotations: UPSERT },
  archive_webhook: { annotations: DELETE },
  upsert_tag: { annotations: UPSERT },
  delete_tag: { annotations: DELETE },
  // Member management is an open decision; keep removal out until it's made.
  remove_member: { exclude: true },
  create_feedback: { exclude: true },
};
