// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A duration of time, represented as a unit and a value.",
  "properties": {
    "unit": {
      "description": "The unit of time.",
      "enum": [
        "minutes",
        "hours",
        "days",
        "weeks",
        "months"
      ],
      "type": "string"
    },
    "value": {
      "description": "The value of the duration.",
      "type": "integer"
    }
  },
  "required": [
    "unit",
    "value"
  ],
  "type": "object"
};

export default def;
