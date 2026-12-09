// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A group of conditions that any must be met. Can contain nested alls.",
  "properties": {
    "any": {
      "description": "An array of conditions or nested condition groups to evaluate.",
      "items": {
        "anyOf": [
          {
            "$ref": "#/$defs/Condition"
          },
          {
            "$ref": "#/$defs/ConditionGroupAllMatch"
          }
        ],
        "type": "object"
      },
      "type": "array"
    }
  },
  "type": "object"
};

export default def;
