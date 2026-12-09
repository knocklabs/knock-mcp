// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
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
};

export default def;
