# Function steps

Function steps control flow and data rather than sending a message. Their full shapes are in the schema files (`references/WorkflowDelayStep.json` and so on). Durations everywhere are `{"unit": ..., "value": N}`, with units `minutes`, `hours`, `days`, `weeks` or `months` (no `seconds`). Batch steps have their own reference, `references/batch.md`; so do wait for event, AI agent and random cohort steps.

## Delay (`"type": "delay"`)

Pauses the run before the next step.

- `delay_for`: a duration, up to 365 days.
- `delay_until_field_path`: a path (for example `data.reminder_at` or `recipient.trial_ends_at`) that resolves to an ISO 8601 timestamp, up to 365 days ahead. Set `delay_for` as well to delay relative to that timestamp.
- `delay_until_time_windows`: a weekly schedule of when the run may resume, one entry per day with at least one day open. It uses `open`/`closed`, unlike a channel step's send windows, and can't be combined with the other two.
- `workflow_version_mode`: `latest` (new steps) resumes on the latest compatible workflow version; `pinned` stays on the version the run started on. Don't add it to existing steps unless asked.

To wait for something to happen rather than for time to pass, use a wait for event step.

```json
{ "type": "delay", "ref": "wait-1-day", "settings": { "delay_for": { "unit": "days", "value": 1 } } }
```

## Branch (`"type": "branch"`)

Runs the first branch whose conditions match. The last branch is the default: give it `conditions: null` (and a name such as "Default"). There's no separate `default` field or branch `ref`. Each branch has `name`, `conditions`, `steps` and `terminates`; `terminates: true` ends the workflow after that branch.

```json
{
  "type": "branch",
  "ref": "check-plan",
  "branches": [
    { "name": "Pro", "conditions": { "all": [{ "variable": "recipient.plan", "operator": "equal_to", "argument": "pro" }] }, "steps": [] },
    { "name": "Default", "conditions": null, "steps": [] }
  ]
}
```

Steps inside branches need refs that are unique across the whole workflow.

## Throttle (`"type": "throttle"`)

Limits how many runs continue for a recipient within a window. Usually put it first, so throttled runs stop before anything else.

- `throttle_window` (a duration) or `throttle_window_field_path` (a path to an ISO 8601 timestamp).
- `throttle_limit`: how many runs may pass per window; defaults to 1.
- `throttle_key`: a data path (for example `data.project_id`) to throttle per value rather than just per recipient.

To stop a workflow running more than once per recipient at all, use `trigger_frequency` (`references/triggers.md`) instead.

## Fetch (`"type": "http_fetch"`)

Makes an HTTP request and merges the JSON response into the run's `data`, so later steps read it as `{{ data.* }}`. `settings` takes `url` and `method` (lowercase: `get`, `post`, `put`, `delete`, `patch`), plus optional `headers` and `query_params` (a list of `{"key", "value"}` or a template string) and `body` (a string, only for POST and PUT). Values support Liquid; keep secrets in environment variables (`{{ vars.api_token }}`). For a request several workflows share, see reusable requests (`upsert_reusable_request`), which must be committed before a workflow uses them.

## Trigger workflow (`"type": "trigger_workflow"`)

Starts another workflow from this one. `settings` takes `workflow_key`, `recipients`, `data`, `actor`, `tenant` and `cancellation_key`, all supporting Liquid. A common pass-through is `"recipients": "{{ recipient.id }}"` and `"data": "{{ data | json }}"`. The target workflow must exist and be active.

## Update data and update recipient steps

- `update_data`: `settings.data` is a JSON string (or Liquid that renders one) merged into the run's `data`.
- `update_user`: `settings.recipient_mode` is `current` (the run's recipient) or `reference` with `recipient_gid` (`gid://Object/$users/<id>`). `update_object` and `update_tenant` work the same way.
- Their `update_properties` and `data` are JSON strings, not objects.
