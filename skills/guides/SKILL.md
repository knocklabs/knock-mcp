---
name: guides
description: Build in-app guides (banners, modals, cards and other UI your app renders), from the message type that defines their content to targeting, activation, showing them from a workflow or broadcast, and checking what a user sees.
---

# Guides

A guide is in-app UI, such as a banner, modal or card, that your application renders with Knock's guide components. Its content follows a message type, which defines the fields (learn topic `message-types`). Guides are separate from in-app feed notifications: use a guide for lifecycle UI (announcements, upgrade prompts, onboarding) and a workflow's in-app feed step for notifications.

## Creating and updating

1. `list_guides` and `get_guide` to find and read existing guides. Start from an existing guide when changing one.
2. Pick the message type and variant for the content (`list_message_types`, then `get_message_type` for its `semver` and fields).
3. Write the guide, check it with `validate_guide`, then save with `upsert_guide`.
4. Saving creates a draft. A guide only reaches users once it's committed (learn topic `version-control`; ask the user first) and active.
5. `activate_guide` turns it on or off in one environment immediately, with no promotion: `status: true` or `false`, or schedule it with `from` and `until` (ISO 8601 UTC).

`archive_guide` archives a guide in every environment.

## Fields

- `name`, `channel_key` and `steps` are required; the key is the tool's `guide_key` argument. `channel_key` is an in-app guide channel; find it with `list_channels` rather than assuming a key.
- `description`: up to 280 characters. `tags`: internal organisation.
- Don't send fields Knock derives or manages: `type`, `semver`, `guide_audience_conditions` (read-only), `active`, timestamps, `archived_at` or `deleted_at`.

## Steps

A guide usually has one step:

```json
{ "ref": "step_1", "schema_key": "banner", "schema_variant_key": "default", "schema_semver": "1.0.0", "values": { "title": "New: dark mode", "body": "Try it in settings." } }
```

- `ref`: 3–255 characters of lowercase letters, digits, `_` and `-`.
- `schema_key`: the message type's key. `schema_variant_key`: one of its variants. `schema_semver`: its current `semver` from `get_message_type`.
- `values`: field keys to values, matching the variant's fields. A button value is `{ "text", "action" }`; an image value is `{ "url", "alt", "action" }`.
- For images, prefer an existing asset from `list_assets`. Uploading a new one (`request_asset_upload`, then `create_asset`) needs the file's bytes sent to the returned upload URL; if you can't do that, ask the user to add the image in the dashboard.

## Who sees it, and where

- `target_audience_key`: one audience. Leave it out and the guide targets all users. A guide takes only one audience; for anything more specific use conditions.
- `target_property_conditions`: a condition group on `recipient.*`, `data.*` and `tenant.*` (learn topic `conditions`).
- `activation_url_patterns`: where in the app it shows. Each has `directive` (`allow` or `block`) and at least one of `pathname` and `search`, in URLPattern syntax, for example `{ "directive": "allow", "pathname": "/dashboard/*" }`.

To find which recipient properties exist for conditions, use `list_schemas` and `get_schema` (user, tenant or object).

## Showing a guide from a workflow or broadcast

A workflow or broadcast can show a guide to the recipients who reach an in-app guide step (`"channel_type": "in_app_guide"` with `guide_key`; learn topic `workflows`, file `references/in-app-guide.md`). The guide must exist and be committed before the step can reference it, so create the guide, commit it with the user's go-ahead, then add the step.

## Checking what a user sees

- `list_user_guides` (public API) returns the guides a user is eligible for on a guide channel. It takes the channel's ID, not its key (`list_channels`), and optional `tenant` and `data`.
- `reset_user_guide_engagement` clears a user's engagement with a guide so it shows again; `mark_user_guide_as_unarchived` brings back one they dismissed.
