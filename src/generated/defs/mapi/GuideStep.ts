// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A step in a guide that corresponds to a piece of UI and its content.",
  "properties": {
    "name": {
      "description": "A name for the step.",
      "type": "string"
    },
    "ref": {
      "description": "The unique reference string for the step. Must be at minimum 3 characters and at maximum 255 characters in length. Must be in the format of ^[a-z0-9_-]+$.",
      "type": "string"
    },
    "schema_key": {
      "description": "The key of the template schema to use for this step.",
      "type": "string"
    },
    "schema_semver": {
      "description": "The semantic version of the template schema to use.",
      "type": "string"
    },
    "schema_variant_key": {
      "description": "The key of the template schema variant to use.",
      "type": "string"
    },
    "values": {
      "additionalProperties": true,
      "description": "A map of values that make up the step's content. Each value must conform to its respective template schema field settings.",
      "type": "object"
    }
  },
  "required": [
    "ref",
    "schema_key",
    "schema_semver",
    "schema_variant_key"
  ],
  "type": "object"
};

export default def;
