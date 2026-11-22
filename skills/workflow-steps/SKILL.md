---
name: workflow-steps
description: The shape of every workflow and broadcast step type (channel steps such as email, SMS, push, chat and in-app, and function steps such as delay, batch, branch, fetch and throttle), one schema file per type.
---

# Workflow and broadcast steps

`upsert_workflow`, `validate_workflow`, `upsert_broadcast` and `validate_broadcast` take `steps` as plain objects, because every step type together is too large to advertise. Each step's fields depend on its `type`. This topic has one schema file per step type.

## How to edit steps

1. Read the current workflow (`get_workflow`) or broadcast (`get_broadcast`) and change its existing `steps`, rather than writing steps from scratch.
2. For a step type you haven't seen, read its file below with `learn` (topic `workflow-steps`, file `<name>.json`).
3. Check the result with `validate_workflow` or `validate_broadcast` before you save it.

For edits across several steps, `start_agent_session` is often simpler.

Broadcasts use a subset of these types: the channel steps, plus branch, delay and random cohort steps. Branch and random cohort steps contain further steps, which have the same shapes.

## Step types

<!-- schema-files: mapi WorkflowStep | stub WorkflowStep=workflow-steps Condition=conditions ConditionGroup=conditions -->
