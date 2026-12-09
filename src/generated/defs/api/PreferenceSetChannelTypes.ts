// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Channel type preferences.",
  "properties": {
    "chat": {
      "description": "Whether the channel type is enabled for the preference set.",
      "oneOf": [
        {
          "type": "boolean"
        },
        {
          "$ref": "#/$defs/PreferenceSetChannelTypeSetting"
        }
      ]
    },
    "email": {
      "description": "Whether the channel type is enabled for the preference set.",
      "oneOf": [
        {
          "type": "boolean"
        },
        {
          "$ref": "#/$defs/PreferenceSetChannelTypeSetting"
        }
      ]
    },
    "http": {
      "description": "Whether the channel type is enabled for the preference set.",
      "oneOf": [
        {
          "type": "boolean"
        },
        {
          "$ref": "#/$defs/PreferenceSetChannelTypeSetting"
        }
      ]
    },
    "in_app_feed": {
      "description": "Whether the channel type is enabled for the preference set.",
      "oneOf": [
        {
          "type": "boolean"
        },
        {
          "$ref": "#/$defs/PreferenceSetChannelTypeSetting"
        }
      ]
    },
    "push": {
      "description": "Whether the channel type is enabled for the preference set.",
      "oneOf": [
        {
          "type": "boolean"
        },
        {
          "$ref": "#/$defs/PreferenceSetChannelTypeSetting"
        }
      ]
    },
    "sms": {
      "description": "Whether the channel type is enabled for the preference set.",
      "oneOf": [
        {
          "type": "boolean"
        },
        {
          "$ref": "#/$defs/PreferenceSetChannelTypeSetting"
        }
      ]
    }
  },
  "type": "object"
};

export default def;
