# Triggers

How a workflow starts is set by `trigger_events`. Leave it out (or empty) for a workflow your application triggers through the API, the most common case. Otherwise every entry must have the same `type`: `audience` or `source_event`.

## API triggers

Applications call `trigger_workflow` (public API) with:

- `recipients` (required): up to 1,000 user IDs, object references (`{"id", "collection"}`), or objects that identify recipients inline (learn topic `recipients`).
- `data`: the payload templates read as `{{ data.* }}`. The whole payload can be up to 10MB.
- `actor`: who performed the action. `tenant`: the tenant to run for, which applies its overrides and tags every message.
- `cancellation_key`: set it to be able to cancel the runs later with `cancel_workflow` (workflow key as `name`, the same `cancellation_key`, and optionally `recipients` to cancel only some).

`trigger_workflow` runs the committed workflow in the environment its key belongs to. To try out uncommitted changes, use `run_test_workflow`.

## Validating trigger data

`trigger_data_json_schema` is a JSON Schema (root `type: object`) for the trigger's `data`. A trigger whose `data` doesn't match is rejected with a 422, which protects templates from missing fields. Use `required`, `enum` and nested objects as needed; leave it out for no validation. `run_test_workflow` data has to match it too.

## Trigger frequency

`trigger_frequency` controls repeat runs:

- `every_trigger` (default): run every time.
- `once_per_recipient`: run at most once per recipient, ever. Use it for welcome and onboarding workflows.
- `once_per_recipient_per_tenant`: once per recipient in each tenant.

It's separate from a throttle step, which limits how often a recipient gets messages within a time window (`references/function-steps.md`).

## Audience triggers

Run the workflow when a user joins an audience:

```json
{ "trigger_events": [{ "type": "audience", "audience_key": "churned-users", "audience_action_type": "member_added" }] }
```

`audience_action_type` is only `member_added`. A workflow supports one audience trigger, and the audience must exist in the same environment. A dynamic audience triggers as users' properties change to match it. Audiences need to be committed before they have members.

## Source event triggers

To run a workflow when a source (Segment, Stripe, a custom HTTP source and others) receives an event, don't write a `source_event` entry in `trigger_events` by hand: it needs the source's internal ID. Add a mapping on the source instead:

1. Save the workflow with no `trigger_events`.
2. Find the event name the source receives: `list_source_events`, or real payloads from `list_source_logs` (filter with `event`).
3. Read the source with `get_source`, and add a mapping under `environment_settings.<environment slug>.mappings`:

```json
{
  "event_type": "order.completed",
  "action_type": "workflows_trigger",
  "action_parameters": { "key": "order-confirmation", "recipients": "body.userId", "data": "body.properties" }
}
```

   `action_parameters` takes the workflow `key`, `recipients` (a path into the event payload, required), and optional `data`, `actor`, `tenant` and `cancellation_key` paths. Use paths that exist in real payloads from `list_source_logs`.
4. Save with `upsert_source`. Sources save immediately, with no commit.
5. Check `get_source_status`: `mappings_requiring_commit` lists workflows whose trigger only changes once that workflow is committed. Offer to commit them.

Rules:

- Only one `workflows_trigger` mapping per event type and workflow in an environment. Edit the existing one rather than adding another.
- To pause a mapping, set `active: false`. To remove one, set `is_deleted: true`; a deleted trigger mapping can keep firing until the workflow is committed, so set `active: false` too to stop it now.
- Recipients must exist when the workflow runs. Either point `recipients` at user IDs that are identified separately (for example a `users_identify` mapping on the same event), or at full user objects that identify them inline. Suggest an identify mapping rather than adding one without asking.
- `list_source_logs` with `include=actions` shows what each event did.

### Rehearsing

`rehearse_source` sends a payload through a source's parsing and mappings. It can't run in production. Copy a real payload from `list_source_logs` and change only what you need, such as the recipient ID; don't invent fields. Universal HTTP sources take `{ "body": {...}, "headers": {...} }`, and `headers` is required even when empty. Older HTTP and CDP sources (Segment, RudderStack) take the flat event (`type`, `event`, `userId`, `properties`). Check the source's type to know which.
