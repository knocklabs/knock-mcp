---
name: workflows
description: Build, trigger and test workflows. Covers workflow fields and settings, triggers (API, audience and source events, trigger data validation and frequency), every step type with guidance (channel steps and their templates, Liquid, batch, delay, branch, throttle, fetch, wait for event, AI agent, random cohort, send windows, in-app guide) and schema files for each.
---

# Workflows

A workflow is a set of steps that runs for each recipient it's triggered for. Its body needs `name` and `steps`; the key is the tool's `workflow_key` argument.

## Building and editing

1. Read the current workflow with `get_workflow` and change it, rather than writing it from scratch. `list_workflows` finds existing ones.
2. Read the reference for any step type you're adding (below). Steps are plain objects in `upsert_workflow`; their full shapes are here.
3. Check with `validate_workflow`, then save with `upsert_workflow`.
4. Saving creates a draft. Committing publishes it; promotion moves it to the next environment. Ask before committing or promoting: learn topic `version-control`.
5. `activate_workflow` turns a workflow on or off in one environment immediately, without promotion.

`archive_workflow` archives a workflow in every environment, not just one, and frees its key.

For edits across many steps, `start_agent_session` is often simpler.

## Workflow fields

- `steps`: the steps, run in order. Every step needs a `ref` that's unique in the workflow, including steps nested in branch and random cohort steps.
- `trigger_events`, `trigger_data_json_schema`, `trigger_frequency`: how the workflow starts. See [`triggers.md`](references/triggers.md).
- `conditions`: a condition group that must match for the workflow to run at all (learn topic `conditions`).
- `exit_criteria`: up to five goal conditions; when any matches, in-flight runs exit.
- `settings.is_commercial` (defaults to false) and `settings.override_preferences` (defaults to false; true sends on every channel even when the recipient has opted out).
- `categories`: preference categories recipients can opt out of (learn topic `preferences`). `tags`: internal organisation. `description`: up to 280 characters.

## Testing

- `run_test_workflow` runs the workflow's current version, including uncommitted changes, for up to 5 recipients with the `data`, `actor` and `tenant` you pass. It sends real messages, so use your own test recipients, and `step_id` to run a single channel step. Use a real recipient ID; ask the user rather than inventing one. Build `data` from `trigger_data_json_schema`, or from the `data.*` values the templates use.
- `preview_workflow_template` renders one channel step with sample data, without sending.
- `trigger_workflow` (public API) runs the committed workflow the way an application would.
- Then check what happened with learn topic `debugging`.

## References

Read one with `learn`, topic `workflows`, and the file's path:

- [`triggers.md`](references/triggers.md): API, audience and source event triggers, trigger data validation and frequency, cancelling runs.
- Channel steps and their templates: [`email.md`](references/email.md) (layouts, visual blocks or HTML, sender overrides), [`sms.md`](references/sms.md), [`push.md`](references/push.md), [`chat.md`](references/chat.md) (Slack, Microsoft Teams, Discord), [`in-app-feed.md`](references/in-app-feed.md), [`webhook.md`](references/webhook.md) (`channel_type` `http`), [`in-app-guide.md`](references/in-app-guide.md) (showing a guide).
- [`liquid.md`](references/liquid.md): variables (`data`, `vars`, `recipient`, `actor`, `tenant`), Knock's filters, partials and translations.
- [`send-windows.md`](references/send-windows.md): when a channel step may send.
- [`function-steps.md`](references/function-steps.md): delay, branch, throttle, fetch, trigger workflow and update steps.
- [`batch.md`](references/batch.md), [`wait-for-event.md`](references/wait-for-event.md), [`ai-agent.md`](references/ai-agent.md), [`random-cohort.md`](references/random-cohort.md).

Every step's `type` is its kind (`channel`, `delay`, `batch`, `branch` and so on). Channel steps are always `"type": "channel"` plus a `channel_type`; never use the channel name as the type. A channel step needs either `channel_key` (from `list_channels`; keys differ between accounts) or `channel_group_key`, not both, except in-app guide steps. Conditions on a step are covered by learn topic `conditions`.

## Step types

Each file is a step type's full schema. Channel step files point to the references above for their `template` and `channel_overrides`.

<!-- schema-files: mapi WorkflowStep | stub WorkflowStep=workflows Condition=conditions ConditionGroup=conditions EmailTemplate=workflows/references/email.md EmailChannelSettings=workflows/references/email.md SmsTemplate=workflows/references/sms.md SmsChannelSettings=workflows/references/sms.md PushTemplate=workflows/references/push.md PushChannelSettings=workflows/references/push.md ChatTemplate=workflows/references/chat.md ChatChannelSettings=workflows/references/chat.md InAppFeedTemplate=workflows/references/in-app-feed.md InAppFeedChannelSettings=workflows/references/in-app-feed.md WebhookTemplate=workflows/references/webhook.md -->
