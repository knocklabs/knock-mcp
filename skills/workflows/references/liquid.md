# Liquid in templates

Every template field (subjects, bodies, URLs, headers, block content) supports [Liquid](https://shopify.github.io/liquid/).

## Variables

| Namespace | What it holds | Example |
| --- | --- | --- |
| `data` | The trigger payload passed when the workflow runs | `{{ data.order_id }}` |
| `vars` | Environment variables (`list_variables`), including `manage_preferences_url` | `{{ vars.app_name }}` |
| `recipient` | The recipient: a user or an object | `{{ recipient.name }}` |
| `actor` | Who performed the action | `{{ actor.name }}` |
| `tenant` | The tenant the workflow ran for | `{{ tenant.name }}` |
| `timestamp` | When the activity happened (ISO 8601) | `{{ timestamp }}` |
| `workflow` | The current workflow | `{{ workflow.key }}` |
| `current_message` | The message being rendered | `{{ current_message.id }}` |
| `total_activities`, `total_actors`, `activities`, `actors` | Batched activity, after a batch step | `{% for a in activities %}` |

A common mistake is reading trigger data from `vars`: values passed when the workflow is triggered are in `data`. `vars` holds environment-level settings such as an app name.

Give optional values a default: `{{ recipient.name | default: "there" }}`.

## Knock filters

| Filter | Example | Output |
| --- | --- | --- |
| `timezone` | `{{ timestamp \| timezone: "America/New_York" }}` | `2023-12-31T19:30:00-05:00` |
| `date` (optional timezone) | `{{ data.starts_at \| date: "%-I:%M %p %Z", recipient.timezone }}` | `2:30 PM EST` |
| `format_date_in_locale` | `{{ timestamp \| format_date_in_locale: "en-GB", "long" }}` | `31 December 2023` |
| `format_datetime_in_locale` | `{{ timestamp \| format_datetime_in_locale: "en-GB", "medium", "short" }}` | `31 Dec 2023, 14:30` |
| `format_number` | `{{ 10000 \| format_number: "en" }}` | `10,000` |
| `currency` | `{{ 10 \| currency: "GBP", "en" }}` | `£10.00` |
| `rounded_currency` | `{{ 10.99 \| rounded_currency: "GBP", "en" }}` | `£11` |
| `pluralize` | `{{ total_actors \| pluralize: "user", "users" }}` | `users` |
| `titlecase` | `{{ data.project_name \| titlecase }}` | `My Project Name` |
| `json` / `from_json` | `{{ recipient \| json }}` | a JSON string |
| `from_markdown` | `{{ data.comment_body \| from_markdown }}` | HTML |
| `compare_versions` | `{{ "1.0.0" \| compare_versions: "2.0.0" }}` | `-1` |
| `md5`, `sha256`, `hmac_sha256` | `{{ recipient.id \| hmac_sha256: "secret-key" }}` | a hash |
| `intersect` | `{{ data.a \| intersect: data.b }}` | common elements |

Standard Liquid filters (`default`, `upcase`, `truncate`, `split`, `join`, `size`, `map`, `sort`, `where`, `divided_by` and others), tags (`if`/`elsif`/`else`, `unless`, `case`, `for`, `assign`) and whitespace control (`{%-` and `-%}`) all work.

## Patterns

```liquid
{{ recipient.name | split: " " | first | default: "there" }}

{% if total_actors == 1 %}{{ actors[0].name }}{% elsif total_actors == 2 %}{{ actors[0].name }} and {{ actors[1].name }}{% else %}{{ actors[0].name }} and {{ total_actors | minus: 1 }} others{% endif %}

{{ data.amount_cents | divided_by: 100.0 | currency: "USD", "en" }}
```

## Partials

Partials are reusable fragments, such as headers, footers and branded buttons. Check `list_partials` before writing shared content. Render one with `{% render "partial-key" %}`, or pass parameters: `{% render "partial-key", title: data.title %}`. In email visual blocks, partials whose `visual_block_enabled` is true can be a `partial` block.

## Translations

If the account uses translations (`list_translations`), reference a key with `{{ "OrderReady" | t }}`.
