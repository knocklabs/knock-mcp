// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Workflow or category preferences within a preference set",
  "oneOf": [
    {
      "type": "boolean"
    },
    {
      "description": "The settings object for a workflow or category, where you can specify channel types or conditions.",
      "properties": {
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
        "conditions": {
          "description": "A list of conditions to apply to a channel type.",
          "items": {
            "$ref": "#/$defs/Condition"
          },
          "type": [
            "array",
            "null"
          ]
        }
      },
      "type": "object"
    }
  ],
  "type": "object"
};

export default def;
