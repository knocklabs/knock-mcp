// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A JSON field used in a message type.",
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
      "description": "Settings for the json field.",
      "properties": {
        "default": {
          "description": "The default value of the JSON field.",
          "type": [
            "object",
            "null"
          ]
        },
        "description": {
          "type": [
            "string",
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
        },
        "schema": {
          "description": "A JSON schema used to validate the structure of the JSON provided. Must be a valid JSON schema.",
          "type": [
            "object",
            "null"
          ]
        }
      },
      "type": "object"
    },
    "type": {
      "description": "The type of the field.",
      "enum": [
        "json"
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
