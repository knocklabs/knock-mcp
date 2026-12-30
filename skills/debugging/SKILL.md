---
name: debugging
description: Work out why a notification didn't arrive or looked wrong. Find the layer that failed (the API request, the workflow run or the message delivery), read run events, skip reasons and message statuses, and fix the cause.
---

# Debugging notifications

## Approach

1. Find the layer where it went wrong:
   - **The request**: did the trigger or API call succeed? (422s, wrong environment, wrong key.)
   - **The workflow run**: did the run start, and what happened at each step? (Skips, render errors, conditions.)
   - **The message**: was a message created, and what did the provider say? (Statuses, delivery logs.)
2. Form a hypothesis from the evidence, not guesswork, and say what you checked.
3. Propose the smallest fix, show what changes, and get the user's go-ahead before writing anything.

Work in the right environment: data in development and production is separate, and API keys belong to one environment.

## Workflow runs

- `list_workflow_recipient_runs`: runs for one recipient, filtered by `workflow`, `recipient`, `status`, `tenant`, `has_errors: true` and a time range (`starting_at`, `ending_at`).
- `get_workflow_recipient_run`: one run with its events. A run's `status` is `queued`, `processing`, `paused`, `completed`, `cancelled` or `exited`.

Each event has `event` (what happened), `status` (`ok` or `error`), and `step_ref` and `step_type` for step events.

### Error events

| Event | Meaning |
| --- | --- |
| `recipient_missing` | The recipient couldn't be found; identify them first (`identify_user`). |
| `template_render_failed` | A Liquid template failed to render. `errors[]` gives the line and a type: `undefined_variable`, `undefined_filter`, `wrong_filter_arity` or `argument_error`. |
| `message_failed` | The message couldn't be queued for delivery. |
| `http_fetch_error` | A fetch step got an error or timed out; the event has the response status and body. |
| `ai_fetch_error` | An AI agent step failed. |
| `update_data_error`, `update_recipient_error` | An update step failed. |
| `random_cohort_branch_step_error` | Assigning a cohort failed. |
| `open_batch_missing`, `run_source_missing` | Data the paused run needed was deleted. |
| `recipient_merge_resolution_error` | The recipient was merged into another while the run was paused. |
| `internal_error` | An unclassified error; read its `message`. |

### Skipped steps

`step_skipped` events have a `reason`. Most are expected outcomes, not bugs:

- **Preferences**: `opted_out_of_categories`, `opted_out_of_channel`, `opted_out_of_workflow`, `opted_out_of_commercial`. Check the recipient's preference set (`get_user_preference_set`; learn topic `preferences`) and the workflow's categories and `is_commercial`.
- **Missing contact details**: `no_email_set_for_recipient`, `no_phone_number_for_recipient`, `no_push_tokens_for_recipient`, `no_chat_connections_for_recipient`. Check the user (`get_user`) and their channel data (`get_user_channel_data`; learn topic `channel-data`).
- **Conditions and channels**: `conditions_not_met`, `channel_conditions_not_met`, `channel_configuration_missing` (the step's channel isn't configured in this environment; check `list_channels`).
- **Batch, delay and throttle**: reasons such as `batch_key_missing`, `empty_batch`, `invalid_delay_duration` or `throttle_key_missing` mean the step's settings or the data they read are wrong.
- **Trigger workflow steps**: `trigger_workflow_step_workflow_not_found`, `trigger_workflow_step_workflow_inactive`, `trigger_workflow_step_liquid_error`.

Run-level events: `workflow_inactive` (activate it with `activate_workflow`), `workflow_throttled`, and `workflow_cancelled`, `workflow_stopped` or `workflow_paused`.

## Messages

- `list_messages` (filter by `workflow_run_id`, `workflow_recipient_run_id`, `source` for a workflow key, `status`, `engagement_status`, `channel_id`, `tenant`, or time) and `list_messages_for_user`.
- `get_message`, `get_message_contents` (exactly what was rendered), `list_message_events` (its timeline) and `list_message_delivery_logs` (each attempt's request to and response from the provider).

No message for a step means the problem is earlier: look at the run's events.

### Delivery status

There's no `failed` status; failures after queueing show as `undelivered` or `bounced`, with details in the delivery logs.

| Status | Meaning |
| --- | --- |
| `queued` | Created, not yet handed to the provider. Wait briefly and check again. |
| `sent` | The provider accepted it; delivery may still be in progress. |
| `delivered` | The provider reported delivery. If the user still didn't see it, check spam folders and engagement. |
| `delivery_attempted` | Sent, but the provider's final state is unclear. |
| `undelivered` | The provider or Knock reported a failure. Read the delivery logs. |
| `bounced` | The provider reported a bounce. Check the address and the bounce in the delivery logs. |
| `not_sent` | Knock chose not to send it. |

Engagement statuses (`seen`, `read`, `interacted`, `link_clicked`, `archived`) are separate from delivery, and can repeat.

### Common causes

- **Provider authentication errors (401 or 403 in delivery logs)**: the channel's credentials are wrong or expired; the user fixes them in the dashboard.
- **Rate limits (429)**: the provider throttled sends.
- **Blank or broken content**: read `get_message_contents`, then the template and the `data` the run had.
- **Wrong channel**: the step's `channel_key` points at a channel that isn't configured in this environment.

## API requests

- `sk_` keys are secret, for servers (triggering, identifying); `pk_` keys are publishable, for client SDKs. Each key belongs to one environment.
- A trigger that succeeded but shows nothing usually went to another environment, often the hidden development environment of an account without environments enabled.
- A 422 on trigger usually means `recipients` is missing or malformed, the workflow key doesn't exist in that environment, `data` doesn't match the workflow's `trigger_data_json_schema`, or the `actor` or `tenant` doesn't resolve.
- A 429 is rate limiting: back off, using `Retry-After` when present.

## Escalating

If you can't find the cause, point the user to the docs (docs.knock.app) or support@knock.app with the environment, workflow key, recipient, time window (UTC), run and message IDs, and any request ID.
