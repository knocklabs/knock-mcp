import { tools as generatedTools } from "../generated/api";
import type { JsonSchema } from "../registry/types";
import { loosenDefs, replaceDefs } from "./schema";
import { HINTS, type Overrides } from "./types";

const CHANNEL_DATA =
  "Channel data keyed by channel ID, e.g. push tokens or a Slack connection. Its shape depends on the channel's provider; use search_documentation for the shape a provider expects.";
const PREFERENCES =
  "A preference set with channel_types, workflows and categories settings. Use search_documentation for the full shape.";

/** Recipient payloads inline channel data and preference sets, which make up most of their size. */
const LOOSENED_DEFS: Record<string, string> = {
  InlineChannelDataRequest: CHANNEL_DATA,
  InlinePreferenceSetRequest: PREFERENCES,
  PreferenceSetRequest: PREFERENCES,
};

const userId = { type: "string", description: "A user ID." };
const optionalText = { type: ["string", "null"] };

/**
 * Compact stand-ins for the inline identification defs. The spec lets many
 * endpoints identify a user, object or tenant inline, so its versions pull in
 * every user field, or a tenant's settings, branding, channel data and
 * preferences, wherever a tool takes a recipient or tenant. These accept the
 * same values (an ID, or an object with its identifying fields plus any other
 * properties) and send the agent to identify_user, set_object or set_tenant,
 * which inline their full body and so keep every field.
 */
const COMPACT_DEFS: Record<string, JsonSchema> = {
  RecipientReference: {
    description: "A recipient: a user ID, or an object reference with id and collection.",
    anyOf: [
      userId,
      {
        type: "object",
        properties: { id: { type: "string" }, collection: { type: "string" } },
        required: ["id", "collection"],
      },
    ],
  },
  RecipientRequest: {
    description:
      "A recipient: prefer a user ID, or an object reference with id and collection. To set a user's or object's details, call identify_user or set_object first. Extra properties on an object identify it inline.",
    anyOf: [
      userId,
      {
        type: "object",
        properties: {
          id: { type: "string" },
          collection: {
            type: "string",
            description: "The object's collection. Omit for a user.",
          },
        },
        required: ["id"],
        additionalProperties: true,
      },
    ],
  },
  InlineIdentifyUserRequest: {
    type: "object",
    description:
      "A user to identify: id plus any user properties. For channel_data, preferences or the full field list, call identify_user for that user.",
    properties: {
      id: { type: "string" },
      name: optionalText,
      email: optionalText,
      phone_number: optionalText,
      locale: optionalText,
      timezone: optionalText,
    },
    required: ["id"],
    additionalProperties: true,
  },
  InlineIdentifyObjectRequest: {
    type: "object",
    description:
      "An object to identify: id and collection plus any properties. For channel_data, preferences or the full field list, call set_object for that object.",
    properties: { id: { type: "string" }, collection: { type: "string" }, name: optionalText },
    required: ["id", "collection"],
    additionalProperties: true,
  },
  InlineTenantRequest: {
    description:
      "A tenant: prefer its ID, or an object with id, an optional name and any custom properties. To set a tenant's settings (such as branding), channel_data or preferences, call set_tenant first.",
    // Inline rather than a $ref to TenantRequest, so tools carry one tenant def, not two.
    anyOf: [
      { type: "string", description: "A tenant ID." },
      {
        type: "object",
        properties: { id: { type: "string" }, name: optionalText },
        required: ["id"],
        additionalProperties: true,
      },
    ],
  },
  TenantRequest: {
    type: "object",
    description:
      "A tenant to set: id, an optional name and any custom properties. For settings (such as branding), channel_data or preferences, call set_tenant for that tenant.",
    properties: { id: { type: "string" }, name: optionalText },
    required: ["id"],
    additionalProperties: true,
  },
};

/** Loosens and compacts whichever inline identification defs a tool's schema contains. */
function trimRecipients(schema: JsonSchema): JsonSchema {
  const present = (s: JsonSchema, names: string[]) => {
    const defs = (s.$defs ?? {}) as Record<string, unknown>;
    return names.filter((name) => name in defs);
  };
  // Each step prunes defs nothing references any more, so look each set up after the last step.
  const loosened = loosenDefs(
    schema,
    Object.fromEntries(
      present(schema, Object.keys(LOOSENED_DEFS)).map((n) => [n, LOOSENED_DEFS[n]]),
    ),
  );
  const compact = present(loosened, Object.keys(COMPACT_DEFS));
  return replaceDefs(loosened, Object.fromEntries(compact.map((n) => [n, COMPACT_DEFS[n]])));
}

/**
 * Adds the trims to every public API tool whose schema uses those defs,
 * merged into its reviewed override (or as its only override, for read
 * tools), so a new endpoint that takes a recipient is trimmed too.
 */
function withRecipientTrims(overrides: Overrides): Overrides {
  const out: Overrides = { ...overrides };
  for (const tool of generatedTools) {
    const defs = Object.keys((tool.inputSchema.$defs ?? {}) as object);
    if (!defs.some((name) => name in COMPACT_DEFS || name in LOOSENED_DEFS)) continue;
    out[tool.name] = { ...out[tool.name], inputSchema: trimRecipients };
  }
  return out;
}

/**
 * Public API overrides, keyed by generated name.
 * Every write tool needs an entry with `annotations`: that entry is the
 * review that lets it ship. HINTS documents the reviewed classification.
 * Recipient and tenant trims are added by withRecipientTrims below.
 */
export const apiOverrides: Overrides = withRecipientTrims({
  // Sends messages.
  trigger_workflow: { annotations: HINTS.acts },
  cancel_workflow: { annotations: HINTS.acts },
  merge_user: { annotations: HINTS.acts },
  reset_user_guide_engagement: { annotations: HINTS.acts },
  bulk_update_messages_for_channel: { annotations: HINTS.acts },

  // Schedules.
  create_schedules: { annotations: HINTS.creates },
  bulk_create_schedules: { annotations: HINTS.acts },
  update_schedules: { annotations: HINTS.overwrites },
  delete_schedules: { annotations: HINTS.overwrites },

  // Recipients: identify and set replace the stored record.
  identify_user: { annotations: HINTS.overwrites },
  bulk_identify_users: { annotations: HINTS.acts },
  set_object: { annotations: HINTS.overwrites },
  bulk_set_objects: { annotations: HINTS.acts },
  set_tenant: { annotations: HINTS.overwrites },
  bulk_set_tenants: { annotations: HINTS.acts },
  delete_user: { annotations: HINTS.overwrites },
  delete_object: { annotations: HINTS.overwrites },
  delete_tenant: { annotations: HINTS.overwrites },
  bulk_delete_users: { annotations: HINTS.acts },
  bulk_delete_objects: { annotations: HINTS.acts },
  bulk_delete_tenants: { annotations: HINTS.acts },

  // Audiences and subscriptions.
  add_audience_members: { annotations: HINTS.creates },
  remove_audience_members: { annotations: HINTS.overwrites },
  add_subscriptions_for_object: { annotations: HINTS.creates },
  bulk_add_subscriptions: { annotations: HINTS.acts },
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
});
