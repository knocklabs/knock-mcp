// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An audience membership event to wait for when a recipient enters or exits an audience.",
  "properties": {
    "audience_key": {
      "description": "The key of the audience to wait for membership changes.",
      "type": "string"
    },
    "event_key": {
      "description": "The audience membership transition to wait for.",
      "enum": [
        "enter",
        "exit"
      ],
      "type": "string"
    },
    "event_type": {
      "description": "The type of event to wait for.",
      "enum": [
        "audience"
      ],
      "type": "string"
    }
  },
  "required": [
    "event_type",
    "event_key",
    "audience_key"
  ],
  "type": "object"
};

export default def;
