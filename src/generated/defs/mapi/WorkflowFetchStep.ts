// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A fetch function step. Retrieves data from an external source and merges it into the workflow's `data` scope for use in later steps. Read more in the [docs](https://docs.knock.app/designing-workflows/fetch-function).",
  "properties": {
    "conditions": {
      "anyOf": [
        {
          "$ref": "#/$defs/ConditionGroup"
        },
        {
          "type": "null"
        }
      ],
      "description": "A conditions object that describes one or more conditions to be met in order for the step to be executed.",
      "type": "object"
    },
    "description": {
      "description": "An arbitrary string attached to a workflow step. Useful for adding notes about the workflow for internal purposes.",
      "type": [
        "string",
        "null"
      ]
    },
    "name": {
      "description": "A name for the workflow step.",
      "type": [
        "string",
        "null"
      ]
    },
    "ref": {
      "description": "The reference key of the workflow step. Must be unique per workflow.",
      "type": "string"
    },
    "settings": {
      "$ref": "#/$defs/RequestTemplate"
    },
    "type": {
      "description": "The type of the workflow step.",
      "enum": [
        "http_fetch"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "ref",
    "settings"
  ],
  "type": "object"
};

export default def;
