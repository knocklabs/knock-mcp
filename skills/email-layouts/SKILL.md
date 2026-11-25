---
name: email-layouts
description: Create and edit email layouts, the HTML (or MJML) and text wrappers around every email's content, including the required {{ content }} placeholder, footer links, branding overrides and previewing.
---

# Email layouts

An email layout wraps every email that uses it with a shared header, footer and styles. Email steps choose one with `template.settings.layout_key` (learn topic `workflows`, file `references/email.md`); most accounts have a `default` layout.

## Fields

- `name`, `html_layout` and `text_layout` are required; the key is the tool's `email_layout_key` argument.
- `html_layout` and `text_layout` must both contain `{{ content }}`, where the email's rendered body goes. It must be outside HTML comments.
- `is_mjml`: set it when `html_layout` is MJML, which must then contain `<mjml>` tags. Email templates with `is_mjml` need an MJML layout (or none).
- `footer_links`: a list of `{ "text", "url" }`.
- `branding_overrides`: replace the account's branding for this layout: `logo_url`, `icon_url`, `primary_color`, `primary_color_contrast`, `primary_text_color`, `secondary_text_color`, and `dark_*` versions for dark mode.

```json
{
  "name": "Default",
  "html_layout": "<!DOCTYPE html><html><body><header>Acme</header><main>{{ content }}</main><footer><a href=\"{{ vars.manage_preferences_url }}\">Manage preferences</a></footer></body></html>",
  "text_layout": "{{ content }}\n\nManage preferences: {{ vars.manage_preferences_url }}"
}
```

Layouts support Liquid (learn topic `workflows`, file `references/liquid.md`). `{{ vars.manage_preferences_url }}` links each recipient to the hosted preference center, so the footer is a good place for it.

## Creating and editing

1. `list_email_layouts` and `get_email_layout`; start from an existing layout when changing one.
2. Check with `validate_email_layout`.
3. `preview_email_layout` renders a layout from the request body without saving it, with an optional `recipient`, `actor`, `tenant` and `data`.
4. Save with `upsert_email_layout`. Layouts are versioned: commit it before templates use it (learn topic `version-control`; ask first).

A layout change affects every email that uses it, so say which workflows and broadcasts use the layout before saving.
