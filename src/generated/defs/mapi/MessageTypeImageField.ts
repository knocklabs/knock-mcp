// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An image field used in a message type.",
  "properties": {
    "action": {
      "$ref": "#/$defs/MessageTypeTextField"
    },
    "alt": {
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
      "description": "Settings for the image field.",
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
    "type": {
      "description": "The type of the field.",
      "enum": [
        "image"
      ],
      "type": "string"
    },
    "url": {
      "$ref": "#/$defs/MessageTypeUrlField"
    }
  },
  "required": [
    "type",
    "key",
    "label",
    "url",
    "action",
    "alt"
  ],
  "type": "object"
};

export default def;
