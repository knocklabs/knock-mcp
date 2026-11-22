---
name: message-types
description: Build message types (variants, fields and preview template) and partial input schemas, with the schema for every field type (text, textarea, markdown, boolean, select, multi_select, number, color, image, url, button, json, list).
---

# Message types and field types

A message type is a schema for an in-app message that maps to a UI component in your application. It defines the fields available for in-app notifications that use it. Message types are an account-wide catalog stored in Development: requests against other environments read and write the same catalog.

Partials use the same field types: a partial's `input_schema` is a list of field objects declaring the inputs it takes.

## Tools

- Message types: `list_message_types`, `get_message_type`, `upsert_message_type`, `validate_message_type`.
- Partials: `list_partials`, `get_partial`, `upsert_partial`, `validate_partial`, `preview_partial`.

Start from an existing message type or partial (`get_message_type`, `get_partial`), and check your change with `validate_message_type` or `validate_partial` before saving it.

## Shape

- A message type needs `name`, `description` and `preview`, an HTML/Liquid template for its preview. It has `variants`.
- Each variant needs a `key` (3–255 characters, `^[a-z0-9_-]+$`), a `name` and `fields`.
- Each field has a `key`, a `label`, a `type` and `settings`. Which settings apply depends on the type; every type is in `$defs` below.
- A partial needs `type` (`html`, `json`, `markdown` or `text`), `name` and `content`. Its `input_schema` takes the same field objects.

## MessageTypeRequest

<!-- schema: mapi MessageTypeRequest -->
