---
name: preferences
description: Read and set recipient preference sets (channel types, channels, workflows, categories and commercial subscription), with the full PreferenceSetRequest schema.
---

# Preferences

A preference set controls which notifications a recipient receives. A recipient can have more than one: the preference set ID is `default` or a tenant ID, for per-tenant preferences.

## Tools

- Read: `get_user_preference_set`, `list_user_preference_sets`, `get_object_preference_set`, `list_object_preference_sets`.
- Change: `update_user_preference_set`, `update_object_preference_set`, `bulk_set_user_preferences` (up to 1,000 users), `delete_user_preference_set`, `delete_object_preference_set`.
- Inline: `identify_user` and `set_object` take a `preferences` field, and `set_tenant` takes one under `settings.preference_set`. They all use the shape below.

## Changing a preference set

`update_user_preference_set` and `update_object_preference_set` replace the whole set by default. To change one setting and keep the rest, either send `"__persistence_strategy__": "merge"`, or read the set first and send it back with your change.

- `channel_types`: keyed by channel type (`email`, `sms`, `push`, `chat`, `in_app_feed`, `http`). Each value is `true`, `false` or a settings object with `conditions`.
- `channels`: keyed by channel ID, for one specific channel.
- `workflows`: keyed by workflow key. `categories`: keyed by category. Each value is `true`, `false` or a settings object that can carry its own `channel_types`, `channels` and `conditions`.
- `commercial_subscribed`: when `false`, the recipient gets no commercial workflow notifications.

## PreferenceSetRequest

<!-- schema: api PreferenceSetRequest | stub Condition=conditions -->
