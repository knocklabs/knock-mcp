---
name: partials
description: Create and use partials, reusable template fragments such as email headers, footers, buttons and cards. Covers content types, input schemas, visual block partials, rendering them with Liquid and their isolated variable scope.
---

# Partials

A partial is a reusable piece of template content, such as a header, footer, branded button or product card. Change it once and every template that uses it changes. Check `list_partials` before writing shared content: one may already exist.

## Fields

- `name`, `type` and `content` are required; the key is the tool's `partial_key` argument.
- `type`: `html` (for email), `markdown` (chat and in-app), `text` (SMS and plain strings) or `json` (webhook and provider payloads).
- `content`: the template, with Liquid.
- `input_schema`: the parameters the partial takes, as field objects of the same types message types use (`text`, `markdown`, `button`, `image`, `list` and others; learn topic `message-types`).
- `visual_block_enabled`: lets the partial be used as a block in visual email templates. It only applies to `html` partials.
- `description` (up to 280 characters) and `icon_name` for the dashboard.

## Using a partial

In any template:

```liquid
{% render "callout-card", title: data.title, recipient_name: recipient.name %}
```

In a visual email template, an HTML partial with `visual_block_enabled` can be a block: `{ "type": "partial", "name": "...", "key": "callout-card", "attrs": { ... } }`, where `attrs` holds the `input_schema` values.

### Partials can't see the template's variables

A partial renders in its own scope. `data`, `recipient`, `actor` and `tenant` are empty inside it. It only sees:

1. the arguments passed on `render` (or a visual block's `attrs`), by their own names;
2. `vars`, the environment variables.

So pass in what it needs (`recipient_name: recipient.name`) and use `{{ recipient_name }}` inside the partial. This is the most common reason a partial renders blank.

## Creating and editing

1. `list_partials` and `get_partial`; start from an existing partial when changing one.
2. Check with `validate_partial`, and `preview_partial` to render it.
3. Save with `upsert_partial`. Partials are versioned: commit one before templates use it (learn topic `version-control`; ask first). `discard_partial_changes` returns it to its last commit.

A partial change affects every template that renders it, so mention that when proposing one.
