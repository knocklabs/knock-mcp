---
name: message-types
description: Build message types (variants, fields and preview template), which guides use for their content and partials for their inputs, with the schema for every field type (text, textarea, markdown, boolean, select, multi_select, number, color, image, url, button, json, list).
---

# Message types and field types

A message type is a schema for an in-app message that maps to a UI component in your application. It defines the fields available for in-app notifications that use it. Message types are an account-wide catalog stored in Development: requests against other environments read and write the same catalog.

Guides use message types for their content (learn topic `guides`), and partials use the same field types for their `input_schema` (learn topic `partials`).

## Tools

- Message types: `list_message_types`, `get_message_type`, `upsert_message_type`, `validate_message_type`.

Start from an existing message type (`get_message_type`), and check your change with `validate_message_type` before saving it. Committing a message type publishes it in every environment, production included, so only commit when the user asks (learn topic `version-control`).

## Shape

- A message type needs `name`, `description` and `preview`, an HTML/Liquid template for its preview. It has `variants`.
- Each variant needs a `key` (3–255 characters, `^[a-z0-9_-]+$`), a `name` and `fields`. Every message type needs a variant keyed `default`.
- Each field has a `key`, a `label`, a `type` and `settings`. Which settings apply depends on the type; every type is in `$defs` below.
- A partial's `input_schema` takes the same field objects.

## MessageTypeRequest

<!-- schema: mapi MessageTypeRequest -->
