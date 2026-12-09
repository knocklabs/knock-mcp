// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "additionalProperties": true,
  "description": "A custom [Object](https://docs.knock.app/concepts/objects) entity which belongs to a collection.",
  "properties": {
    "channel_data": {
      "description": "An optional set of [channel data](https://docs.knock.app/managing-recipients/setting-channel-data) for the object. This is a list of `ChannelData` objects.",
      "oneOf": [
        {
          "$ref": "#/$defs/InlineChannelDataRequest"
        },
        {
          "type": "null"
        }
      ]
    },
    "collection": {
      "description": "The collection this object belongs to.",
      "type": "string"
    },
    "created_at": {
      "description": "Timestamp when the resource was created.",
      "format": "date-time",
      "type": [
        "string",
        "null"
      ]
    },
    "id": {
      "description": "Unique identifier for the object.",
      "type": "string"
    },
    "name": {
      "description": "An optional name for the object.",
      "type": [
        "string",
        "null"
      ]
    },
    "preferences": {
      "description": "An optional set of [preferences](https://docs.knock.app/concepts/preferences) for the object.",
      "oneOf": [
        {
          "$ref": "#/$defs/InlinePreferenceSetRequest"
        },
        {
          "type": "null"
        }
      ]
    }
  },
  "required": [
    "id",
    "collection"
  ],
  "type": "object"
};

export default def;
