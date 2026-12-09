// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A button field used in a message type.",
  "properties": {
    "action": {
      "$ref": "#/$defs/MessageTypeTextField"
    },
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
      "description": "Settings for the button field.",
      "properties": {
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
    "text": {
      "$ref": "#/$defs/MessageTypeTextField"
    },
    "type": {
      "description": "The type of the field.",
      "enum": [
        "button"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "key",
    "label",
    "text",
    "action"
  ],
  "type": "object"
};

export default def;
