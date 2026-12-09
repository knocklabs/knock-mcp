/**
 * Public API overrides, keyed by generated tool name. As for mAPI, every
 * write tool needs an entry that sets `annotations` to be listed.
 */
import type { JSONSchema } from "../tool-types";
import { ACTION, CREATE, DELETE, READ, STATE, UPSERT, loosen, type ToolOverride } from "./helpers";

/**
 * Inline recipient, tenant and object schemas carry full channel data and
 * preference set schemas, which make up most of these tools' size. Calls
 * that set those belong to set_user_channel_data and the preference tools.
 */
const SLIM_DEFS: Record<string, string> = {
  InlineChannelDataRequest:
    "Channel data keyed by channel ID, such as push tokens or Slack connections. Use set_user_channel_data or set_object_channel_data for the full shape.",
  InlinePreferenceSetRequest:
    "Preference sets keyed by preference set ID. Use update_user_preference_set for the full shape.",
  PreferenceSetRequest:
    "A preference set with `categories`, `channel_types`, `channels` and `workflows`. See https://docs.knock.app/api-reference/users/preferences.",
};

function slimRecipients(schema: JSONSchema): JSONSchema {
  let next = schema;
  const defs = () => (next.$defs ?? {}) as Record<string, JSONSchema>;
  for (const [name, hint] of Object.entries(SLIM_DEFS)) {
    if (defs()[name]) next = loosen(next, `/$defs/${name}`, hint);
  }
  return next;
}

const slim = (annotations: ToolOverride["annotations"]): ToolOverride => ({
  annotations,
  inputSchema: slimRecipients,
});

export const apiOverrides: Record<string, ToolOverride> = {
  // Workflow runs
  trigger_workflow: {
    ...slim(ACTION),
    description:
      "Trigger a workflow for one or more recipients. This sends real notifications in the environment it runs in. To test a workflow from the dashboard's test runner instead, use run_test_workflow.",
  },
  cancel_workflow: { annotations: ACTION },

  // Users
  identify_user: slim(UPSERT),
  bulk_identify_users: slim(UPSERT),
  delete_user: { annotations: DELETE },
  bulk_delete_users: { annotations: ACTION },
  merge_user: { annotations: ACTION },
  // Signs a URL for the user; stores nothing.
  generate_preference_center_signed_url: { annotations: READ },

  // Objects and subscriptions
  set_object: slim(UPSERT),
  bulk_set_objects: slim(UPSERT),
  delete_object: { annotations: DELETE },
  bulk_delete_objects: { annotations: ACTION },
  add_subscriptions_for_object: slim(STATE),
  bulk_add_subscriptions: slim(STATE),
  delete_subscriptions_for_object: { annotations: DELETE },
  bulk_delete_subscriptions: { annotations: ACTION },

  // Tenants
  set_tenant: slim(UPSERT),
  bulk_set_tenants: slim(UPSERT),
  delete_tenant: { annotations: DELETE },
  bulk_delete_tenants: { annotations: ACTION },

  // Audiences
  add_audience_members: slim(STATE),
  remove_audience_members: slim(DELETE),

  // Schedules
  create_schedules: slim(CREATE),
  bulk_create_schedules: slim(CREATE),
  update_schedules: slim(UPSERT),
  delete_schedules: { annotations: DELETE },

  // Preferences
  update_user_preference_set: { annotations: UPSERT },
  delete_user_preference_set: { annotations: DELETE },
  bulk_set_user_preferences: { annotations: UPSERT },
  update_object_preference_set: { annotations: UPSERT },
  delete_object_preference_set: { annotations: DELETE },

  // Channel data and providers
  set_user_channel_data: { annotations: UPSERT },
  unset_user_channel_data: { annotations: DELETE },
  set_object_channel_data: { annotations: UPSERT },
  unset_object_channel_data: { annotations: DELETE },
  slack_provider_revoke_access: { annotations: ACTION },
  ms_teams_provider_revoke_access: { annotations: ACTION },

  // Messages: status changes keep the message and can be reversed.
  mark_message_seen: { annotations: STATE },
  mark_message_unseen: { annotations: STATE },
  mark_message_read: { annotations: STATE },
  mark_message_unread: { annotations: STATE },
  mark_message_interacted: { annotations: STATE },
  archive_message: { annotations: STATE },
  unarchive_message: { annotations: STATE },
  batch_mark_messages_as_seen: { annotations: STATE },
  batch_mark_messages_as_unseen: { annotations: STATE },
  batch_mark_messages_as_read: { annotations: STATE },
  batch_mark_messages_as_unread: { annotations: STATE },
  batch_mark_messages_as_interacted: { annotations: STATE },
  batch_mark_messages_as_archived: { annotations: STATE },
  batch_mark_messages_as_unarchived: { annotations: STATE },
  // Changes every matching message in a channel at once.
  bulk_update_messages_for_channel: { annotations: ACTION },

  // User guides
  mark_user_guide_as_seen: { annotations: STATE },
  mark_user_guide_as_interacted: { annotations: STATE },
  mark_user_guide_as_archived: { annotations: STATE },
  mark_user_guide_as_unarchived: { annotations: STATE },
  reset_user_guide_engagement: { annotations: ACTION },
};
