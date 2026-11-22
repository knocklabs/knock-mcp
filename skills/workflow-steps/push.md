# Push steps

A push step is a channel step: `"type": "channel"` with `"channel_type": "push"`, a unique `ref`, and either `channel_key` (from `list_channels`) or `channel_group_key`, not both.

```json
{
  "type": "channel",
  "ref": "send-push",
  "channel_type": "push",
  "channel_key": "<key from list_channels>",
  "template": {
    "title": "New message from {{ actor.name }}",
    "text_body": "{{ data.message_preview }}",
    "settings": { "delivery_type": "content" }
  }
}
```

## Template

- `title`, `text_body` and `settings` are required. Both text fields support Liquid; see `liquid.md`.
- `settings.delivery_type` is `content` for a visible notification or `silent` for a data-only one, which sends no body.
- `settings.payload_overrides` is JSON that overrides the payload sent to the push provider, for example a custom sound or badge count.
- Push goes to the device tokens in the recipient's channel data for this channel; learn topic `channel-data` has the shapes.

## Channel overrides

`channel_overrides` (a sibling of `template`) takes `token_deregistration`.

Run `validate_workflow` before saving, and `preview_workflow_template` after.

## PushTemplate

<!-- schema: mapi PushTemplate -->

## PushChannelSettings (channel_overrides)

<!-- schema: mapi PushChannelSettings -->
