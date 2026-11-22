# Batch steps

A batch step collects triggers for a recipient over a window, then continues once with all of them. Use it for digests and to cut noise. Batches are per recipient: the first trigger opens the window, and later triggers for the same recipient join it. `batch_key` (a data path such as `data.page_id`) splits a recipient's triggers into separate batches.

## Settings

- `batch_window` (a duration, up to 90 days) or `batch_until_field_path` (a path to an ISO 8601 timestamp). One of the two is required.
- `batch_window_type`: `fixed` (default) or `sliding`, where each new trigger extends the window. A sliding window needs `batch_window_extension_limit`, the most the window can grow to.
- `batch_items_max_limit`: close early once this many triggers arrive (2–1000).
- `batch_order`: `asc` (default) or `desc`, which picks whether templates get the first or last activities.
- `batch_execution_mode`: `accumulate` (default) or `flush_leading`, where the first trigger runs straight through and later ones batch. The leading run isn't included in the batched run's `activities`; `total_activities == 1` identifies it.
- `batch_items_render_limit`: how many activities and actors templates get (1–100, default 10). Enterprise only.
- `workflow_version_mode`: `latest` (new steps) keeps the batch open across publishes; `pinned` stays on the version that opened it. Don't add it to existing steps unless asked.

## In templates after a batch

- `total_activities` and `total_actors`: counts.
- `activities`: the batched triggers (10 by default), each with its own `data` and `actor`. `actors`: the unique actors.
- `data`: the triggers' data merged, last write wins for simple values. Nested objects and lists aren't kept, and long strings are truncated, so read per-trigger values from `activities`.

```liquid
{{ total_activities }} new {{ total_activities | pluralize: "comment", "comments" }}
{% for activity in activities %}- {{ activity.actor.name }}: {{ activity.data.comment }}
{% endfor %}{% if total_activities > activities.size %}…and {{ total_activities | minus: activities.size }} more{% endif %}
```

## Cancelling

Cancelling a run (`cancel_workflow`) removes its trigger from the batch. Cancelling the trigger that opened the batch doesn't close the window; if every trigger is cancelled, the channel steps are skipped.
