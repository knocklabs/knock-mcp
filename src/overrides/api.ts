import { loosenDefs, pruneDefs } from "./schema";
import { HINTS, type Overrides } from "./types";
import type { JsonSchema } from "../registry/types";

const CHANNEL_DATA =
  "Channel data keyed by channel ID, e.g. push tokens or a Slack connection. Its shape depends on the channel's provider; use search_documentation for the shape a provider expects.";
const PREFERENCES =
  "A preference set with channel_types, workflows and categories settings. Use search_documentation for the full shape.";

/** Recipient payloads inline channel data and preference sets, which make up most of their size. */
const RECIPIENT_DEFS: Record<string, string> = {
  InlineChannelDataRequest: CHANNEL_DATA,
  InlinePreferenceSetRequest: PREFERENCES,
  PreferenceSetRequest: PREFERENCES,
};

/** Loosens whichever recipient defs this tool's schema contains. */
function trimRecipients(schema: JsonSchema): JsonSchema {
  const defs = (schema.$defs ?? {}) as Record<string, unknown>;
  const present = Object.fromEntries(
    Object.entries(RECIPIENT_DEFS).filter(([name]) => name in defs),
  );
  return Object.keys(present).length ? loosenDefs(schema, present) : pruneDefs(schema);
}

/**
 * Public API overrides, keyed by generated name.
 * Every write tool needs an entry with `annotations`: that entry is the
 * review that lets it ship. HINTS documents the reviewed classification.
 */
export const apiOverrides: Overrides = {
  // Sends messages.
  trigger_workflow: { annotations: HINTS.acts, inputSchema: trimRecipients },
  cancel_workflow: { annotations: HINTS.acts },
  merge_user: { annotations: HINTS.acts },
  reset_user_guide_engagement: { annotations: HINTS.acts },
  bulk_update_messages_for_channel: { annotations: HINTS.acts },

  // Schedules.
  create_schedules: { annotations: HINTS.creates, inputSchema: trimRecipients },
  bulk_create_schedules: { annotations: HINTS.acts, inputSchema: trimRecipients },
  update_schedules: { annotations: HINTS.overwrites, inputSchema: trimRecipients },
  delete_schedules: { annotations: HINTS.overwrites },

  // Recipients: identify and set replace the stored record.
  identify_user: { annotations: HINTS.overwrites, inputSchema: trimRecipients },
  bulk_identify_users: { annotations: HINTS.acts, inputSchema: trimRecipients },
  set_object: { annotations: HINTS.overwrites, inputSchema: trimRecipients },
  bulk_set_objects: { annotations: HINTS.acts, inputSchema: trimRecipients },
  set_tenant: { annotations: HINTS.overwrites, inputSchema: trimRecipients },
  bulk_set_tenants: { annotations: HINTS.acts, inputSchema: trimRecipients },
  delete_user: { annotations: HINTS.overwrites },
  delete_object: { annotations: HINTS.overwrites },
  delete_tenant: { annotations: HINTS.overwrites },
  bulk_delete_users: { annotations: HINTS.acts },
  bulk_delete_objects: { annotations: HINTS.acts },
  bulk_delete_tenants: { annotations: HINTS.acts },

  // Audiences and subscriptions.
  add_audience_members: { annotations: HINTS.creates, inputSchema: trimRecipients },
  remove_audience_members: { annotations: HINTS.overwrites, inputSchema: trimRecipients },
  add_subscriptions_for_object: { annotations: HINTS.creates, inputSchema: trimRecipients },
  bulk_add_subscriptions: { annotations: HINTS.acts, inputSchema: trimRecipients },
  delete_subscriptions_for_object: { annotations: HINTS.overwrites },
  bulk_delete_subscriptions: { annotations: HINTS.acts },

  // Preferences and channel data.
  update_user_preference_set: { annotations: HINTS.overwrites },
  update_object_preference_set: { annotations: HINTS.overwrites },
  delete_user_preference_set: { annotations: HINTS.overwrites },
  delete_object_preference_set: { annotations: HINTS.overwrites },
  bulk_set_user_preferences: { annotations: HINTS.acts },
  set_user_channel_data: { annotations: HINTS.overwrites },
  set_object_channel_data: { annotations: HINTS.overwrites },
  unset_user_channel_data: { annotations: HINTS.overwrites },
  unset_object_channel_data: { annotations: HINTS.overwrites },
  slack_provider_revoke_access: { annotations: HINTS.overwrites },
  ms_teams_provider_revoke_access: { annotations: HINTS.overwrites },

  // Message and guide engagement state: reversible toggles.
  archive_message: { annotations: HINTS.reversible },
  unarchive_message: { annotations: HINTS.reversible },
  mark_message_interacted: { annotations: HINTS.reversible },
  mark_message_read: { annotations: HINTS.reversible },
  mark_message_seen: { annotations: HINTS.reversible },
  mark_message_unread: { annotations: HINTS.reversible },
  mark_message_unseen: { annotations: HINTS.reversible },
  batch_mark_messages_as_archived: { annotations: HINTS.reversible },
  batch_mark_messages_as_interacted: { annotations: HINTS.reversible },
  batch_mark_messages_as_read: { annotations: HINTS.reversible },
  batch_mark_messages_as_seen: { annotations: HINTS.reversible },
  batch_mark_messages_as_unarchived: { annotations: HINTS.reversible },
  batch_mark_messages_as_unread: { annotations: HINTS.reversible },
  batch_mark_messages_as_unseen: { annotations: HINTS.reversible },
  mark_user_guide_as_archived: { annotations: HINTS.reversible },
  mark_user_guide_as_interacted: { annotations: HINTS.reversible },
  mark_user_guide_as_seen: { annotations: HINTS.reversible },
  mark_user_guide_as_unarchived: { annotations: HINTS.reversible },

  // Returns a signed URL; changes nothing.
  generate_preference_center_signed_url: { annotations: HINTS.reads },
};
