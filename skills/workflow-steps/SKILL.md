---
name: workflow-steps
description: Write workflow and broadcast steps. Channel steps (email, SMS, push, chat, in-app feed, webhook) each have a reference with guidance and their template schema, plus a Liquid reference; every step type, including function steps such as delay, batch, branch, fetch and throttle, has a schema file.
---

# Workflow and broadcast steps

`upsert_workflow`, `validate_workflow`, `upsert_broadcast` and `validate_broadcast` take `steps` as plain objects, because every step type together is too large to advertise. Each step's fields depend on its `type`. This topic has one schema file per step type.

## How to edit steps

1. Read the current workflow (`get_workflow`) or broadcast (`get_broadcast`) and change its existing `steps`, rather than writing steps from scratch.
2. For a channel step, read its channel reference below; for any other step type you haven't seen, read its schema file. Both are `learn` with topic `workflow-steps` and the file name.
3. Check the result with `validate_workflow` or `validate_broadcast` before you save it.

For edits across several steps, `start_agent_session` is often simpler.

Broadcasts use a subset of these types: the channel steps, plus branch, delay and random cohort steps. Branch and random cohort steps contain further steps, which have the same shapes.

## Channel steps and templates

Channel steps send a message: `"type": "channel"` plus a `channel_type`. Each channel has a reference with an example step, guidance, its template schema and its `channel_overrides` schema. Read the one you need with `learn` (topic `workflow-steps`, file below):

- `email.md`: layouts, visual blocks or HTML, buttons and sender overrides.
- `sms.md`
- `push.md`: title, body and delivery type.
- `chat.md`: Slack, Microsoft Teams, Discord and other chat apps.
- `in-app-feed.md`: feed notifications, action URLs and buttons.
- `webhook.md`: `channel_type` `http`.
- `liquid.md`: variables (`data`, `vars`, `recipient`, `actor`, `tenant`), Knock's filters, partials and translations, for every template.

Every channel step needs a unique `ref` and either `channel_key` (from `list_channels`; keys differ between accounts) or `channel_group_key`, not both. The exception is an in-app guide step (`channel_type` `in_app_guide`): it takes a `guide_key` naming a guide that's been committed, and no channel key, `template`, `channel_overrides` or `send_windows`. Conditions on a step are covered by the learn topic `conditions`.

## Step types

Each file is a step type's full schema. The channel step files point to the references above for their `template` and `channel_overrides`.

<!-- schema-files: mapi WorkflowStep | stub WorkflowStep=workflow-steps Condition=conditions ConditionGroup=conditions EmailTemplate=workflow-steps/email.md EmailChannelSettings=workflow-steps/email.md SmsTemplate=workflow-steps/sms.md SmsChannelSettings=workflow-steps/sms.md PushTemplate=workflow-steps/push.md PushChannelSettings=workflow-steps/push.md ChatTemplate=workflow-steps/chat.md ChatChannelSettings=workflow-steps/chat.md InAppFeedTemplate=workflow-steps/in-app-feed.md InAppFeedChannelSettings=workflow-steps/in-app-feed.md WebhookTemplate=workflow-steps/webhook.md -->
