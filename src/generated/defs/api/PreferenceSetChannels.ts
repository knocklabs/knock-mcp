// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "additionalProperties": {
    "description": "Whether the specific channel (by channel_id) is enabled for the preference set, or a settings object with conditions.",
    "oneOf": [
      {
        "type": "boolean"
      },
      {
        "$ref": "#/$defs/PreferenceSetChannelSetting"
      }
    ]
  },
  "description": "Channel preferences.",
  "type": "object"
};

export default def;
