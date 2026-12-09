// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A boolean field used in a message type.",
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
      "description": "Settings for the boolean field.",
      "properties": {
        "default": {
          "description": "The default value of the boolean field.",
          "type": "boolean"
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
        }
      },
      "type": "object"
    },
    "type": {
      "description": "The type of the field.",
      "enum": [
        "boolean"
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
