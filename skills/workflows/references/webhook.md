# Webhook steps

A webhook step is a channel step: `"type": "channel"` with `"channel_type": "http"` (not `webhook`), a unique `ref`, and either `channel_key` (from `list_channels`) or `channel_group_key`, not both.

```json
{
  "type": "channel",
  "ref": "send-webhook",
  "channel_type": "http",
  "channel_key": "<key from list_channels>",
  "template": {
    "url": "https://example.com/hooks/notifications",
    "method": "post",
    "headers": [{ "key": "Authorization", "value": "Bearer {{ vars.webhook_token }}" }],
    "body": "{ \"recipient\": \"{{ recipient.id }}\", \"order\": \"{{ data.order_id }}\" }"
  }
}
```

## Template

- `url` and `method` (`get`, `post`, `put`, `delete` or `patch`) are required.
- `headers` and `query_params` are lists of `{ "key": "...", "value": "..." }` with string values.
- `body` is a string, usually JSON, and is only used for POST and PUT requests.
- Values support Liquid; see `references/liquid.md`. Keep secrets in environment variables (`vars`, see `list_variables`) rather than in the template.

Webhook steps have no `channel_overrides`.

Check the step with `validate_workflow` (or `validate_broadcast`) before saving. In a workflow, `preview_workflow_template` then renders it with sample `recipient`, `actor` and `data`; `run_test_workflow` or `run_test_broadcast` sends a real test.

## WebhookTemplate

<!-- schema: mapi WebhookTemplate -->
