# Email steps

An email step is a channel step: `"type": "channel"` with `"channel_type": "email"`. It needs a `ref` that's unique in its workflow or broadcast, and either `channel_key` (from `list_channels`) or `channel_group_key` (from `list_channel_groups`), not both. Channel keys differ between accounts, so don't copy them from examples.

```json
{
  "type": "channel",
  "ref": "send-email",
  "channel_type": "email",
  "channel_key": "<key from list_channels>",
  "template": {
    "settings": { "layout_key": "default" },
    "subject": "{{ actor.name }} commented on {{ data.document_name }}",
    "visual_blocks": [
      { "type": "markdown", "content": "Hi {{ recipient.name | default: \"there\" }},\n\n**{{ actor.name }}** left a comment." },
      { "type": "button_set", "buttons": [{ "label": "View comment", "action": "{{ data.comment_url }}", "variant": "solid" }] },
      { "type": "divider" }
    ]
  }
}
```

## Template

- `subject` and `settings` are required, and `settings` needs `layout_key`. Use `list_email_layouts` to see layouts; most accounts have `default`.
- The body is either `visual_blocks` or `html_body`, never both.
  - **Visual blocks** (prefer them for new emails): an array rendered top to bottom. Block types are `markdown` (`content`), `button_set` (`buttons`, each with `label`, `action` and a `variant` of `solid` or `outline`, nothing else), `divider`, `image` (`url`, optional `alt` and `action`), `html` (`content`) and `partial` (`name`, `key` and `attrs`, all required; only partials whose `visual_block_enabled` is true).
  - Any block can take `layout_attrs` for spacing; when you send it, include all four of `padding_top`, `padding_right`, `padding_bottom` and `padding_left`.
  - **HTML**: `html_body`, for when the user asks for raw HTML or blocks can't do the job. Set `is_mjml` to true for MJML, which needs an MJML layout or no layout.
- When editing an existing email, keep its mode. Don't convert between visual blocks and HTML unless asked.
- `text_body` is optional; it's generated from the HTML or blocks when omitted.
- `settings.pre_content` is Liquid injected above the message in the layout, useful for setting variables the layout reads. `settings.attachment_key` is the path in the trigger `data` that holds attachments.
- Everything above supports Liquid; see `references/liquid.md`. For shared headers, footers or buttons, check `list_partials` before writing new content.

## Channel overrides

Sender and tracking settings come from the channel. Override them for one step only when the user asks, in `channel_overrides`, a sibling of `template`, not inside it: `from_address`, `from_name`, `reply_to_address`, `to_address`, `cc_address`, `bcc_address`, `link_tracking`, `open_tracking`, `json_overrides`. Address fields support Liquid.

## Check before saving

1. `type` is `channel` and `channel_type` is `email`.
2. `settings.layout_key` is set.
3. Exactly one of `visual_blocks` or `html_body`.
4. Every button has `variant` `solid` or `outline`.
5. `subject` is set.

Check the step with `validate_workflow` (or `validate_broadcast`) before saving. In a workflow, `preview_workflow_template` then renders it with sample `recipient`, `actor` and `data`; `run_test_workflow` or `run_test_broadcast` sends a real test.

## EmailTemplate

<!-- schema: mapi EmailTemplate -->

## EmailChannelSettings (channel_overrides)

<!-- schema: mapi EmailChannelSettings -->
