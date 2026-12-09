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
    ],
    "$defs": {
      "ChannelGroupRequest": {
        "description": "A request to create or update a channel group.",
        "properties": {
          "channel_rules": {
            "description": "Rules for determining which channels should be used.",
            "items": {
              "$ref": "#/$defs/ChannelGroupRuleRequest"
            },
            "type": "array"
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
        },
        "required": [
          "name",
          "channel_type"
        ],
        "type": "object"
      },
      "ChannelGroupRuleRequest": {
        "description": "A rule that determines if a channel should be executed as part of a channel group.",
        "properties": {
          "argument": {
            "description": "For conditional rules, the value to compare against. Required for `if` and `unless` rules unless the operator takes no value, such as `exists`. For `is_in_random_cohort`, a 0–100 percentage with at most one decimal place.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_key": {
            "description": "The key of the channel this rule applies to.",
            "type": "string"
          },
          "index": {
            "description": "The order index of this rule within the channel group.",
            "type": "integer"
          },
          "operator": {
            "description": "For conditional rules, the operator to apply. Required for `if` and `unless` rules. For `is_in_random_cohort`, `variable` must be `recipient.id` and `argument` is a 0–100 percentage.",
            "enum": [
              "equal_to",
              "not_equal_to",
              "greater_than",
              "less_than",
              "greater_than_or_equal_to",
              "less_than_or_equal_to",
              "contains",
              "not_contains",
              "contains_all",
              "not_contains_all",
              "is_timestamp_before",
              "is_timestamp_on_or_after",
              "is_timestamp_between",
              "is_between",
              "empty",
              "not_empty",
              "exists",
              "not_exists",
              "is_timestamp",
              "is_timestamp_before_now",
              "is_timestamp_on_or_after_now",
              "is_audience_member",
              "is_not_audience_member",
              "is_in_random_cohort",
              null
            ],
            "type": [
              "string",
              "null"
            ]
          },
          "rule_type": {
            "description": "The type of rule (if = conditional, unless = negative conditional, always = always apply).",
            "enum": [
              "if",
              "unless",
              "always"
            ],
            "type": "string"
          },
          "variable": {
            "description": "For conditional rules, the variable to evaluate. Required for `if` and `unless` rules, except with an audience operator. For `is_in_random_cohort`, must be `recipient.id`.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "channel_key",
          "rule_type"
        ],
        "type": "object"
      }
    }
  },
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
