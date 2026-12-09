// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A multi-select field used in a message type.",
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
      "description": "Settings for the multi_select field.",
      "properties": {
        "default": {
          "description": "The default values for the multi-select field.",
          "items": {
            "type": "string"
          },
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
        "options": {
          "description": "The available options for the multi-select field.",
          "items": {
            "properties": {
              "label": {
                "description": "The display label for the option.",
                "type": "string"
              },
              "value": {
                "description": "The value for the option.",
                "type": "string"
              }
            },
            "required": [
              "value"
            ],
            "type": "object"
          },
          "type": "array"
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
        "multi_select"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "key",
    "label",
    "settings"
  ],
  "type": "object"
};

export default def;
