// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A set of settings for the commercial subscribed preference. Currently, this can only be a list of conditions to apply.",
  "properties": {
    "conditions": {
      "description": "A list of conditions to apply to the commercial subscribed preference.",
      "items": {
        "$ref": "#/$defs/Condition"
      },
      "type": "array"
    }
  },
  "required": [
    "conditions"
  ],
  "type": "object"
};

export default def;
