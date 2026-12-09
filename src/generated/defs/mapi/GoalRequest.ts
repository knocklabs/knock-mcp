// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A goal payload for upsert or validate.",
  "properties": {
    "condition": {
      "$ref": "#/$defs/GoalCondition"
    },
    "description": {
      "description": "An optional description for the goal. Maximum of 280 characters allowed.",
      "type": [
        "string",
        "null"
      ]
    },
    "name": {
      "description": "A name for the goal. Must be at minimum 1 character and at maximum 255 characters in length.",
      "type": "string"
    }
  },
  "required": [
    "name",
    "condition"
  ],
  "type": "object"
};

export default def;
