# Wait for event steps

A wait for event step pauses the run until a matching event arrives for the recipient, or until it times out. Use it for follow-ups ("if they haven't opened the email in a day…") and for waiting on things like a payment. To pause for a fixed time, use a delay step instead.

## Settings

- `event` (required): what to wait for. `event_type` is one of:
  - `integration_source`: an event from a source. Needs `event_key` (the event name) and `integration_source_key`. Set `recipient_path` to where the recipient's user ID is in the payload: `body.userId` style paths for universal HTTP sources, the bare field name (`userId`) for older ones. Check a real payload in `list_source_logs`, or ask the user; the default may not fit.
  - `message`: a message event. Needs `event_key` (`delivered`, `read`, `link_clicked`, `interacted`, `bounced` and others), `source_type` (`workflow`, `broadcast` or `guide`) and `source_key`.
  - `workflow`: `event_key` `started` or `completed`, for a run of the workflow named by `source_key` for the same recipient.
  - `audience`: `event_key` `enter` or `exit`, with `audience_key`.
  - `recipient`: the recipient was updated (`event_key` is always `updated`).
- `match_conditions`: required (with at least one condition) for `message` and `workflow` events, optional otherwise. It's a list of `{ "operator": "and", "conditions": [...] }` groups, not the `all`/`any` shape other steps use. Conditions read the incoming event through `event.*` variables.
- `expires_after`: a duration for how long to wait.
- `on_match` and `on_timeout`: `continue` or `halt`, what the run does when the event arrives or the wait expires.

## Example: wait for the welcome email to be opened, then follow up

```json
{
  "type": "wait_for_event",
  "ref": "wait-for-open",
  "settings": {
    "event": { "event_type": "message", "event_key": "read", "source_type": "workflow", "source_key": "welcome" },
    "match_conditions": [{ "operator": "and", "conditions": [{ "variable": "event.data.recipient_id", "operator": "equal_to", "argument": "{{ recipient.id }}" }] }],
    "expires_after": { "unit": "days", "value": 3 },
    "on_match": "continue",
    "on_timeout": "halt"
  }
}
```

A match condition's `argument` can use Liquid from the current run, as `{{ recipient.id }}` does here, to match the event against this run. The steps after it run only once the email is read; if it isn't read within 3 days, the run stops. Check the shape with `validate_workflow`.
