---
name: broadcasts
description: Create, test, schedule and send broadcasts, one-off sends to an audience or every user. Covers the draft, scheduled and sent lifecycle, targeting, the step types broadcasts allow, and channel templates and Liquid for their steps, with schema files for each step type.
---

# Broadcasts

A broadcast is a one-off send: it runs its steps once for every member of its audience. Its body needs `name` and `steps`; the key is the tool's `broadcast_key` argument.

## Lifecycle

- `upsert_broadcast` saves the broadcast as a draft. It sends nothing, and broadcasts aren't committed or promoted.
- `send_broadcast` sends it now, or schedules it with `send_at` (ISO 8601 UTC, at least 60 seconds ahead).
- `cancel_broadcast` returns a scheduled broadcast to draft.
- `status` is `draft`, `scheduled` or `sent`. Only a draft can be sent, and a sent broadcast can't be sent again.

Sending messages a whole audience and can't be undone, so it needs confirmation: call `send_broadcast_prepare` first. It looks up the broadcast and returns who it will reach and a `confirmation_token`. Show that to the user, and only if they confirm, call `send_broadcast` with the same arguments and the token. Schedule with `send_at` rather than by setting `scheduled_at` in the body.

## Building and editing

1. `list_broadcasts` and `get_broadcast` to find and read existing ones.
2. Write or change the steps, using the references below.
3. Check with `validate_broadcast`, then save with `upsert_broadcast`.
4. Test with `run_test_broadcast`: it runs the current version for one `recipient` (a real user ID; ask the user rather than inventing one) without sending to the audience. `settings.sandbox_mode` generates messages without delivering them, `settings.skip_delay` skips delay steps, and `step_id` runs one channel step.

## Fields

- `target_audience_key`: the audience to send to (`list_audiences`). **Leave it out and the broadcast goes to every user in the environment**, so only do that deliberately. An audience needs to be committed before it has members.
- `steps`: see below.
- `settings.is_commercial` defaults to **true** for broadcasts (false for workflows), so commercial-unsubscribe preferences apply. `settings.override_preferences` (default false) sends even to recipients who opted out.
- `categories`: preference categories recipients can opt out of. `tags`: must already exist in the account's tag catalog. `description`: up to 280 characters.

## Steps

Broadcasts allow only these step types: channel steps (email, SMS, push, chat, in-app feed, webhook and in-app guide), branch, delay and random cohort. There's no batch, throttle, fetch, wait for event, AI agent, trigger workflow or update step. Every step needs a `ref` unique in the broadcast, including steps inside branches and cohorts. A broadcast needs at least one channel step to send anything.

- **Channel steps** are `"type": "channel"` plus a `channel_type`, with `channel_key` (from `list_channels`) or `channel_group_key`, except in-app guide steps.
- **Branch** (`"type": "branch"`): runs the first branch whose conditions match; the last branch, with `conditions: null`, is the default. Conditions: learn topic `conditions`.
- **Delay** (`"type": "delay"`): `settings.delay_for`, a duration such as `{"unit": "days", "value": 1}` (units `minutes` to `months`, no `seconds`).

## References

Read one with `learn`, topic `broadcasts`, and the file's path:

- Channel steps and their templates: [`email.md`](references/email.md), [`sms.md`](references/sms.md), [`push.md`](references/push.md), [`chat.md`](references/chat.md), [`in-app-feed.md`](references/in-app-feed.md), [`webhook.md`](references/webhook.md), [`in-app-guide.md`](references/in-app-guide.md).
- [`liquid.md`](references/liquid.md): template variables, Knock's filters, partials and translations. Broadcasts have no trigger `data`; templates mostly use `recipient`, `tenant` and `vars`.
- [`send-windows.md`](references/send-windows.md): when a channel step may send.
- [`random-cohort.md`](references/random-cohort.md): splitting the audience for experiments.

## Step types

Each file is a step type's full schema. Channel step files point to the references above for their `template` and `channel_overrides`.

<!-- schema-files: mapi WorkflowStep | only WorkflowEmailStep WorkflowSmsStep WorkflowPushStep WorkflowChatStep WorkflowInAppFeedStep WorkflowWebhookStep WorkflowInAppGuideStep WorkflowBranchStep WorkflowDelayStep WorkflowRandomCohortStep | stub WorkflowStep=broadcasts Condition=conditions ConditionGroup=conditions EmailTemplate=broadcasts/references/email.md EmailChannelSettings=broadcasts/references/email.md SmsTemplate=broadcasts/references/sms.md SmsChannelSettings=broadcasts/references/sms.md PushTemplate=broadcasts/references/push.md PushChannelSettings=broadcasts/references/push.md ChatTemplate=broadcasts/references/chat.md ChatChannelSettings=broadcasts/references/chat.md InAppFeedTemplate=broadcasts/references/in-app-feed.md InAppFeedChannelSettings=broadcasts/references/in-app-feed.md WebhookTemplate=broadcasts/references/webhook.md -->
