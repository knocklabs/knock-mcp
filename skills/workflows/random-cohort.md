# Random cohort steps

A random cohort step (`"type": "random_cohort"`) splits recipients into groups by percentage, for experiments such as A/B tests.

- `cohort_branches`, not `branches`: 2 to 10 of them, each with a `percentage` (0–100, at most one decimal place, sent as a number), a `name`, its `steps` and optional `terminates`. The percentages must add up to 100.
- `cohort_key`: what assignment is based on, so the same recipient always lands in the same cohort. Defaults to the recipient ID.

## Before moving steps into cohorts

1. List every `ref` in the workflow or broadcast, including refs inside branch and cohort steps. Refs must stay unique.
2. If a step is duplicated into two cohorts, keep the original `ref` in one (the control) and give the copy a new ref, such as `<ref>_variant`.
3. Update later conditions that refer to the original step (for example `refs.<ref>.engagement_status`) to an `any` group covering both refs, so they work whichever cohort a recipient was in (learn topic `conditions`).
