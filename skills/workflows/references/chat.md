# Chat steps (Slack, Microsoft Teams, Discord and others)

A chat step is a channel step: `"type": "channel"` with `"channel_type": "chat"`, a unique `ref`, and either `channel_key` (from `list_channels`) or `channel_group_key`, not both.

```json
{
  "type": "channel",
  "ref": "send-slack",
  "channel_type": "chat",
  "channel_key": "<key from list_channels>",
  "template": {
    "markdown_body": "**{{ actor.name }}** commented on *{{ data.page_name }}*:\n> {{ data.comment_body }}",
    "summary": "{{ actor.name }} commented on {{ data.page_name }}"
  }
}
```

## Template

- `markdown_body` is required: the message in Markdown, with Liquid; see `references/liquid.md`.
- `json_body` is a JSON string for a provider-specific payload, such as Slack Block Kit. Use it when the message needs the provider's own structure.
- `summary` is plain text that some chat apps show in their push notifications.
- Chat delivers to the connection in the recipient's (or object's) channel data, such as a Slack channel or webhook URL; learn topic `channel-data` has the shapes.

## Channel overrides

`channel_overrides` (a sibling of `template`) takes `link_tracking`, `link_tracking_uses_short_links` (Slack, Discord and Microsoft Teams) and `email_based_user_id_resolution`, which finds the recipient's chat user by email.

Check the step with `validate_workflow` (or `validate_broadcast`) before saving. In a workflow, `preview_workflow_template` then renders it with sample `recipient`, `actor` and `data`; `run_test_workflow` or `run_test_broadcast` sends a real test.

## ChatTemplate

<!-- schema: mapi ChatTemplate -->

## ChatChannelSettings (channel_overrides)

<!-- schema: mapi ChatChannelSettings -->
