// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_channel_group",
  "title": "Upsert a channel group",
  "description": "Creates or updates a channel group by key. Channel groups are account-wide, so a change takes\neffect immediately in every environment, without a commit.\n\nWhen `operator` is `any` and the group has more than one rule, every rule except the last must\nbe an `if` or `unless` rule. Returns a 422 when an `always` rule comes before the last rule.",
  "toolset": "channels",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "channel_group_key"
    ],
    "properties": {
      "channel_group_key": {
        "type": "string",
        "description": "The key of the channel group to upsert."
      },
      "channel_group": {
        "type": "object",
        "description": "A request to create or update a channel group.",
        "required": [
          "name",
          "channel_type"
        ],
        "properties": {
          "channel_rules": {
            "description": "Rules for determining which channels should be used. Full schema: call get_tool_schema with {\"tool\": \"upsert_channel_group\", \"field\": \"channel_group.channel_rules\"} before building this value.",
            "type": "array",
            "items": {
              "type": "object"
            }
          },
          "channel_type": {
            "description": "The type of channels contained in this group.",
            "enum": [
              "email",
              "in_app",
              "in_app_feed",
              "in_app_guide",
              "sms",
              "push",
              "chat",
              "http"
            ],
            "type": "string"
          },
          "name": {
            "description": "The human-readable name of the channel group.",
            "type": "string"
          },
          "operator": {
            "description": "How many matching rules send. `any` sends through the first matching rule's channel only. `all` sends through every matching rule's channel. Defaults to `any`.",
            "enum": [
              "any",
              "all"
            ],
            "type": "string"
          },
          "visible_in": {
            "description": "Optional. Where the channel group is visible as a step destination. Defaults to both workflow and broadcast when creating; omitted on update preserves the existing value.",
            "items": {
              "enum": [
                "workflow",
                "broadcast"
              ],
              "type": "string"
            },
            "type": "array"
          }
        }
      }
    }
  },
  "summarizedFields": [
    "channel_group.channel_rules"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "channel_group_key": {
        "type": "string",
        "description": "The key of the channel group to upsert."
      },
      "channel_group": {
        "$ref": "#/$defs/ChannelGroupRequest"
      }
    },
    "required": [
      "channel_group_key"
    ]
  },
  "definitions": [
    "ChannelGroupRequest",
    "ChannelGroupRuleRequest"
  ],
  "request": {
    "api": "mapi",
    "operationId": "upsertChannelGroup",
    "method": "PUT",
    "path": "/v1/channel_groups/{channel_group_key}",
    "args": {
      "path": [
        "channel_group_key"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "channel_group"
        ]
      }
    }
  }
};

export default tool;
