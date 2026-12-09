// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A group of conditions that must all be met.",
  "properties": {
    "all": {
      "description": "A list of conditions.",
      "items": {
        "$ref": "#/$defs/Condition"
      },
      "type": "array"
    }
  },
  "type": "object"
};

export default def;
