// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "anyOf": [
    {
      "$ref": "#/$defs/ConditionGroupAllMatch"
    },
    {
      "$ref": "#/$defs/ConditionGroupAnyMatch"
    }
  ],
  "description": "A group of conditions to be evaluated.",
  "type": "object"
};

export default def;
