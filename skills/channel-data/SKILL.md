---
name: channel-data
description: Set channel data (push tokens and devices, Slack, Microsoft Teams, Discord and OneSignal connections) for users, objects and tenants, with the schema for every provider shape.
---

# Channel data

Channel data is what a channel needs to deliver to a recipient that isn't on the recipient itself, such as push tokens or a Slack connection. It's stored per recipient and per channel ID, and its shape depends on the channel's provider.

## Tools

- Read: `get_user_channel_data`, `get_object_channel_data`.
- Set: `set_user_channel_data` and `set_object_channel_data` take one channel's `data` and show every provider shape in their own schema. `unset_user_channel_data` and `unset_object_channel_data` remove it.
- Inline: `identify_user`, `set_object` and `set_tenant` take a `channel_data` map. Its keys are channel IDs, and each value is one of the provider shapes below.

Use the Management API's channel tools (for example `list_channels`) to find a channel's ID and provider.

## InlineChannelDataRequest

<!-- schema: api InlineChannelDataRequest -->
