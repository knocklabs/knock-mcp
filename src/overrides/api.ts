/**
 * Public API overrides, keyed by generated tool name. As for mAPI, every
 * write tool needs an entry that sets `annotations` to be listed.
 */
import type { JSONSchema } from "../tool-types";
import {
  ACTION,
  CREATE,
  DELETE,
  READ,
  STATE,
  UPSERT,
  pruneDefs,
  type ToolOverride,
} from "./helpers";

/**
 * Definitions that let a call set channel data and preferences inline, on a
 * recipient, tenant or object (dotted paths reach nested fields). The MCP
 * server leaves those fields out: they
 * pull in every provider's channel data and the whole preference set schema,
 * and agents should use the dedicated tools instead.
 */
const INLINE_DATA_DEFS: Record<string, string[]> = {
  InlineIdentifyUserRequest: ["channel_data", "preferences"],
  InlineIdentifyObjectRequest: ["channel_data", "preferences"],
  TenantRequest: ["channel_data", "preferences", "settings.preference_set"],
  IdentifyUserRequest: ["channel_data", "preferences"],
  SetObjectRequest: ["channel_data", "preferences"],
  BulkSetObjectRequest: ["channel_data", "preferences"],
  SetTenantRequest: ["channel_data"],
};

const INLINE_DATA_HINT =
  "To set channel data, use set_user_channel_data or set_object_channel_data; for preferences, update_user_preference_set or update_object_preference_set.";

/** Applied to every public API tool before its override. */
export function apiSchemaTransform(schema: JSONSchema): JSONSchema {
  const defs = schema.$defs as Record<string, JSONSchema> | undefined;
  if (!defs || !Object.keys(INLINE_DATA_DEFS).some((name) => defs[name])) return schema;
  const next = JSON.parse(JSON.stringify(schema)) as JSONSchema;
  const nextDefs = next.$defs as Record<string, JSONSchema>;
  for (const [name, fields] of Object.entries(INLINE_DATA_DEFS)) {
    const def = nextDefs[name];
    if (!def) continue;
    for (const path of fields) {
      const parts = path.split(".");
      const last = parts.pop()!;
      let node: JSONSchema | undefined = def;
      for (const part of parts) {
        node = (node?.properties as Record<string, JSONSchema> | undefined)?.[part];
      }
      const properties = node?.properties as Record<string, JSONSchema> | undefined;
      if (!node || !properties?.[last]) throw new Error(`${name} has no field ${path}`);
      delete properties[last];
      if (Array.isArray(node.required)) {
        node.required = (node.required as string[]).filter((r) => r !== last);
      }
    }
    def.description = [def.description, INLINE_DATA_HINT].filter(Boolean).join(" ");
  }
  return pruneDefs(next);
}

export const apiOverrides: Record<string, ToolOverride> = {
  // Workflow runs
  trigger_workflow: {
    annotations: ACTION,
    description:
      "Trigger a workflow for one or more recipients. This sends real notifications in the environment it runs in. To test a workflow from the dashboard's test runner instead, use run_test_workflow.",
  },
  cancel_workflow: { annotations: ACTION },

  // Users
  identify_user: { annotations: UPSERT },
  bulk_identify_users: { annotations: UPSERT },
  delete_user: { annotations: DELETE },
  bulk_delete_users: { annotations: ACTION },
  merge_user: { annotations: ACTION },
  // Signs a URL for the user; stores nothing.
  generate_preference_center_signed_url: { annotations: READ },

  // Objects and subscriptions
  set_object: { annotations: UPSERT },
  bulk_set_objects: { annotations: UPSERT },
  delete_object: { annotations: DELETE },
  bulk_delete_objects: { annotations: ACTION },
  add_subscriptions_for_object: { annotations: STATE },
  bulk_add_subscriptions: { annotations: STATE },
  delete_subscriptions_for_object: { annotations: DELETE },
  bulk_delete_subscriptions: { annotations: ACTION },

  // Tenants
  set_tenant: { annotations: UPSERT },
  bulk_set_tenants: { annotations: UPSERT },
  delete_tenant: { annotations: DELETE },
  bulk_delete_tenants: { annotations: ACTION },

  // Audiences
  add_audience_members: { annotations: STATE },
  remove_audience_members: { annotations: DELETE },

  // Schedules
  create_schedules: { annotations: CREATE },
  bulk_create_schedules: { annotations: CREATE },
  update_schedules: { annotations: UPSERT },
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
