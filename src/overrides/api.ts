import type { JsonSchema } from "../registry/types";
import { loosenPresentDefs, replacePresentDefs } from "./schema";
import {
  environmentLabel,
  idList,
  path,
  recipientLabel,
  text,
  type ConfirmationSummary,
} from "./confirmations";
import { HINTS, type Overrides } from "./types";

const CHANNEL_DATA =
  'Channel data keyed by channel ID, e.g. push tokens or a Slack connection. Its shape depends on the channel\'s provider: call learn with topic "channel-data" for every provider shape.';
const PREFERENCES =
  'A preference set with channel_types, channels, workflows and categories settings. Call learn with topic "preferences" for the full shape.';

/** Recipient payloads inline channel data and preference sets, which make up most of their size. */
const LOOSENED_DEFS: Record<string, string> = {
  InlineChannelDataRequest: CHANNEL_DATA,
  InlinePreferenceSetRequest: PREFERENCES,
  PreferenceSetRequest: PREFERENCES,
  Condition:
    'A condition: variable, operator and argument, e.g. {"variable": "recipient.plan", "operator": "equal_to", "argument": "pro"}. Call learn with topic "conditions" for every operator.',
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
      'A user to identify: id plus any user properties. For channel_data, preferences or every field, call identify_user for that user first, or learn topic "recipients".',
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
      'An object to identify: id and collection plus any properties. For channel_data, preferences or every field, call set_object for that object first, or learn topic "recipients".',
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
      'A tenant to set: id, an optional name and any custom properties. For settings (such as branding), channel_data or preferences, call set_tenant for that tenant first, or learn topic "recipients".',
    properties: { id: { type: "string" }, name: optionalText },
    required: ["id"],
    additionalProperties: true,
  },
};

/**
 * Loosens and compacts whichever inline identification defs a tool's schema
 * contains. The generator runs it on every public API tool, before the tool's
 * own `inputSchema` override, so a new endpoint that takes a recipient is
 * trimmed too.
 */
export function trimApiSchema(schema: JsonSchema): JsonSchema {
  // Each step prunes defs nothing references any more, so the second sees what the first left.
  return replacePresentDefs(loosenPresentDefs(schema, LOOSENED_DEFS), COMPACT_DEFS);
}

/** Confirmation summary for deleting one user, object or tenant: checks it exists and names it. */
function summarizeDelete(
  segments: (args: Record<string, unknown>) => string[],
  noun: (args: Record<string, unknown>) => string,
): ConfirmationSummary {
  return async (args, tools) => {
    const record = await tools.read(
      { api: "api", url: path(...segments(args)), environment: text(args.environment) },
      `There's no ${noun(args)} in ${environmentLabel(args)}.`,
    );
    return `Permanently deletes the ${noun(args)}${recipientLabel(record)} and its data in ${environmentLabel(args)}. This can't be undone.`;
  };
}

/** Confirmation summary for a bulk delete: how many, and the first IDs. */
function summarizeBulkDelete(
  idsArg: string,
  noun: string,
  where: (args: Record<string, unknown>) => string = () => "",
): ConfirmationSummary {
  return async (args) =>
    `Permanently deletes ${idList(args[idsArg], noun)}${where(args)} and their data in ${environmentLabel(args)}. This can't be undone.`;
}

/**
 * Public API overrides, keyed by generated name.
 * Every write tool needs an entry with `annotations`: that entry is the
 * review that lets it ship. HINTS documents the reviewed classification.
 * Recipient and tenant trims come from trimApiSchema above.
 */
export const apiOverrides: Overrides = {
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
  delete_user: {
    annotations: HINTS.overwrites,
    confirm: {
      summary: summarizeDelete(
        (args) => ["v1", "users", String(args.user_id)],
        (args) => `user "${args.user_id}"`,
      ),
    },
  },
  delete_object: {
    annotations: HINTS.overwrites,
    confirm: {
      summary: summarizeDelete(
        (args) => ["v1", "objects", String(args.collection), String(args.id)],
        (args) => `object "${args.id}" in the "${args.collection}" collection`,
      ),
    },
  },
  delete_tenant: {
    annotations: HINTS.overwrites,
    confirm: {
      summary: summarizeDelete(
        (args) => ["v1", "tenants", String(args.id)],
        (args) => `tenant "${args.id}"`,
      ),
    },
  },
  bulk_delete_users: {
    annotations: HINTS.acts,
    confirm: { summary: summarizeBulkDelete("user_ids", "user") },
  },
  bulk_delete_objects: {
    annotations: HINTS.acts,
    confirm: {
      summary: summarizeBulkDelete(
        "object_ids",
        "object",
        (args) => ` from the "${args.collection}" collection`,
      ),
    },
  },
  bulk_delete_tenants: {
    annotations: HINTS.acts,
    confirm: { summary: summarizeBulkDelete("tenant_ids", "tenant") },
  },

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

  // Read tools with guidance.
  get_workflow_recipient_run: {
    description:
      'Returns a single workflow recipient run with its associated events. Learn topic "debugging" explains the error events and step_skipped reasons.',
  },

  // Returns a signed URL; changes nothing.
  generate_preference_center_signed_url: { annotations: HINTS.reads },
};
