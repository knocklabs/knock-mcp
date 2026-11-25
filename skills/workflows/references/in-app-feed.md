# In-app feed steps

An in-app feed step is a channel step: `"type": "channel"` with `"channel_type": "in_app_feed"`, a unique `ref`, and either `channel_key` (from `list_channels`) or `channel_group_key`, not both. Use it for notifications in a feed or inbox ("Someone commented on your post"). For banners, modals and other lifecycle UI, use guides instead.

```json
{
  "type": "channel",
  "ref": "in-app",
  "channel_type": "in_app_feed",
  "channel_key": "<key from list_channels>",
  "template": {
    "markdown_body": "**{{ actor.name }}** commented on your post.",
    "action_url": "{{ data.post_url }}"
  }
}
```

## Template

- `markdown_body` is required: the notification in Markdown, with Liquid; see `references/liquid.md`.
- `action_url` is where the notification goes when tapped.
- `action_buttons` is a list of `{ "label": "...", "action": "..." }` for notifications with several actions; `action_url` can then be omitted.

## Channel overrides

`channel_overrides` (a sibling of `template`) takes `link_tracking`.

Check the step with `validate_workflow` (or `validate_broadcast`) before saving. In a workflow, `preview_workflow_template` then renders it with sample `recipient`, `actor` and `data`; `run_test_workflow` or `run_test_broadcast` sends a real test.

## InAppFeedTemplate

<!-- schema: mapi InAppFeedTemplate -->

## InAppFeedChannelSettings (channel_overrides)

<!-- schema: mapi InAppFeedChannelSettings -->
