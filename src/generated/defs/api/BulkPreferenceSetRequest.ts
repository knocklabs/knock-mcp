// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A preference set to apply in a bulk operation. Always replaces existing preferences for the specified set.",
  "properties": {
    "categories": {
      "anyOf": [
        {
          "additionalProperties": {
            "$ref": "#/$defs/PreferenceSetWorkflowCategorySetting"
          },
          "description": "An object where the key is the category and the values are the preference settings for that category.",
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "description": "An object where the key is the category and the values are the preference settings for that category."
    },
    "channel_types": {
      "anyOf": [
        {
          "$ref": "#/$defs/PreferenceSetChannelTypes"
        },
        {
          "type": "null"
        }
      ],
      "description": "An object where the key is the channel type and the values are the preference settings for that channel type."
    },
    "channels": {
      "anyOf": [
        {
          "$ref": "#/$defs/PreferenceSetChannels"
        },
        {
          "type": "null"
        }
      ],
      "description": "An object where the key is the channel ID and the values are the preference settings for that channel ID."
    },
    "commercial_subscribed": {
      "anyOf": [
        {
          "type": "boolean"
        },
        {
          "$ref": "#/$defs/PreferenceSetCommercialSubscribedSetting"
        },
        {
          "type": "null"
        }
      ],
      "description": "Whether the recipient is subscribed to commercial communications. When false, the recipient will not receive commercial workflow notifications. Can also be set to a settings object with conditions that are evaluated at notification send time."
    },
    "id": {
      "description": "Identifier for the preference set to update. Can be `default` or a tenant ID.",
      "type": "string"
    },
    "workflows": {
      "anyOf": [
        {
          "additionalProperties": {
            "$ref": "#/$defs/PreferenceSetWorkflowCategorySetting"
          },
          "description": "An object where the key is the workflow key and the values are the preference settings for that workflow.",
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "description": "An object where the key is the workflow key and the values are the preference settings for that workflow."
    }
  },
  "type": "object"
};

export default def;
