// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A list field used in a message type.",
  "properties": {
    "key": {
      "description": "The unique key of the field.",
      "type": "string"
    },
    "label": {
      "description": "The label of the field.",
      "type": [
        "string",
        "null"
      ]
    },
    "settings": {
      "description": "Settings for the list field.",
      "properties": {
        "default": {
          "description": "The default value of the list field.",
          "type": [
            "array",
            "null"
          ]
        },
        "description": {
          "type": [
            "string",
            "null"
          ]
        },
        "item_schema": {
          "description": "A JSON schema used to validate the structure of each item in the list. Must be a valid JSON schema.",
          "type": [
            "object",
            "null"
          ]
        },
        "placeholder": {
          "type": [
            "string",
            "null"
          ]
        },
        "required": {
          "description": "Whether the field is required.",
          "type": "boolean"
        }
      },
      "type": "object"
    },
    "type": {
      "description": "The type of the field.",
      "enum": [
        "list"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "key",
    "label"
  ],
  "type": "object"
};

export default def;
