// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A reusable request object with attributes to update or create a reusable request.",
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
      "description": "Conditions that must be met before the request runs.",
      "type": [
        "object",
        "null"
      ]
    },
    "description": {
      "description": "An internal note about the reusable request.",
      "type": [
        "string",
        "null"
      ]
    },
    "name": {
      "description": "A name for the reusable request.",
      "type": [
        "string",
        "null"
      ]
    },
    "settings": {
      "$ref": "#/$defs/ReusableRequestSettings"
    },
    "type": {
      "description": "The reusable request type. Only http_fetch is supported.",
      "enum": [
        "http_fetch"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "settings"
  ],
  "type": "object"
};

export default def;
