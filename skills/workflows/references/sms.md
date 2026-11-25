# SMS steps

An SMS step is a channel step: `"type": "channel"` with `"channel_type": "sms"`, a unique `ref`, and either `channel_key` (from `list_channels`) or `channel_group_key`, not both.

```json
{
  "type": "channel",
  "ref": "send-sms",
  "channel_type": "sms",
  "channel_key": "<key from list_channels>",
  "template": {
    "text_body": "{{ recipient.name | default: \"Hi\" }}, your order {{ data.order_id }} has shipped."
  }
}
```

## Template

- `text_body` is required and is the whole message. It supports Liquid; see `references/liquid.md`.
- Messages go to the recipient's `phone_number`, which must be in E.164 format. Set it with `identify_user`.

## Channel overrides

`channel_overrides` (a sibling of `template`) takes `link_tracking`.

Check the step with `validate_workflow` (or `validate_broadcast`) before saving. In a workflow, `preview_workflow_template` then renders it with sample `recipient`, `actor` and `data`; `run_test_workflow` or `run_test_broadcast` sends a real test.

## SmsTemplate

<!-- schema: mapi SmsTemplate -->

## SmsChannelSettings (channel_overrides)

<!-- schema: mapi SmsChannelSettings -->
