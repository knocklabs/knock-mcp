// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A textarea field used in a message type.",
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
      "description": "Settings for the textarea field.",
      "properties": {
        "default": {
          "description": "The default value of the textarea field.",
          "type": [
            "string",
            "null"
          ]
        },
        "description": {
          "type": [
            "string",
            "null"
          ]
        },
        "max_length": {
          "type": "integer"
        },
        "min_length": {
          "type": "integer"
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
        "textarea"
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
