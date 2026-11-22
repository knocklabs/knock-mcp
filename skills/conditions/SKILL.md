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
