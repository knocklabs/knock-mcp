---
name: conditions
description: Write conditions and condition groups (variable, operator, argument; all and any groups), used by workflows, workflow steps and branches, guides, goals, reusable requests and preference sets, with the full schemas and every operator.
---

# Conditions

A condition compares a `variable` with an `argument` using an `operator`:

```json
{ "variable": "recipient.property", "operator": "equal_to", "argument": "some_property" }
```

`variable` and `argument` can each be a static value or a dynamic property. Static values are JSON decoded, so they can be strings, lists, objects, numbers or booleans. Dynamic values are path expressions, such as `recipient.property`. In the Management API `argument` is optional; in the public API it is required.

## Condition groups

Most fields that take conditions take a condition group:

- `{"all": [...]}`: every condition in the list must be met.
- `{"any": [...]}`: at least one entry must be met. Entries are conditions or nested `{"all": [...]}` groups.

```json
{ "any": [{ "all": [{ "variable": "recipient.property", "operator": "equal_to", "argument": "some_property" }] }] }
```

Groups nest one level only: `any` can contain conditions and `all` groups, while `all` contains only conditions. You can't mix `all` and `any` at the same level.

## Arguments

`argument` is always a string, which static values are JSON decoded from: send numbers and booleans as `"1"` or `"true"`. Formats for the operators that need more than one value:

- **Is one of**: `contains` (or `not_contains`) with a JSON array, such as `"[\"US\",\"CA\"]"`, rather than several `equal_to` conditions under `any`.
- **`is_between`**: `"{\"min\":\"100\",\"max\":\"500\"}"`.
- **`is_timestamp_before` and `is_timestamp_on_or_after`**: an ISO 8601 timestamp, or a relative offset such as `"{\"value\":-30,\"unit\":\"days\"}"` (units `minutes`, `hours`, `days`, `weeks`). "Signed up in the last 30 days" is `is_timestamp_on_or_after` with `-30` days.
- **`is_timestamp_between`**: `"{\"start\":\"...\",\"end\":\"...\"}"`.
- **`empty`, `not_empty`, `exists`, `not_exists`**: no argument.

## Variables

A `variable` starts with one of these:

| Prefix | What it reads | Example |
| --- | --- | --- |
| `data` | The trigger payload | `data.plan` |
| `recipient` | The recipient's properties | `recipient.timezone` |
| `actor` | The actor's properties | `actor.role` |
| `tenant` | The tenant's properties | `tenant.plan` |
| `vars` | Environment variables | `vars.feature_enabled` |
| `refs` | Results of earlier steps | `refs.fetch-step.status_code` |
| `run` | The run, such as batch counts | `run.total_activities` |
| `workflow` | The workflow | `workflow.key` |

`list_schemas` and `get_schema` (user, tenant or object) show which recipient and tenant properties exist. Wait for event steps match on the incoming event with `event.*` instead (learn topic `workflows`, file `references/wait-for-event.md`).

### Conditions on an earlier message

To act on whether an earlier channel step's message was engaged with or delivered, compare `refs.<step_ref>.engagement_status` or `refs.<step_ref>.delivery_status` with a `$message.*` value:

- Engagement, with `contains` or `not_contains`: `$message.link_clicked`, `$message.read`, `$message.read_not_link_clicked`, `$message.seen`, `$message.seen_not_read`, `$message.interacted`, `$message.archived`.
- Delivery, which is ordered (`$message.skipped` < `$message.undelivered` < `$message.bounced` < `$message.sent` < `$message.delivered`), so comparisons work: `{"variable": "refs.send-email.delivery_status", "operator": "greater_than_or_equal_to", "argument": "$message.sent"}`.

These aren't described in the API schema, so check a workflow that uses them with `validate_workflow`. If the step was split into random cohorts, cover both steps' refs with an `any` group.

## Where conditions are used

Management API:

- workflows (`conditions`: whether the workflow runs);
- workflow steps (`conditions`: whether the step runs) and branch step branches;
- guides (`target_property_conditions`);
- goals (`match_conditions`);
- reusable requests (`conditions`: what must be met before the request runs).

Public API: preference sets, where channel types, workflows and categories can take `conditions`. Those conditions use a separate operator list; both schemas are below.

Audiences (`upsert_audience`) use their own condition shape, with `property` in place of `variable`. It's in that tool's schema.

## Management API: ConditionGroup and Condition

<!-- schema: mapi ConditionGroup -->

## Public API: Condition (preference sets)

<!-- schema: api Condition -->
