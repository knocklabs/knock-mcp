// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A numeric field used in a message type or partial input schema, with optional min/max bounds and a unit label for display.",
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
      "description": "Settings for the number field.",
      "properties": {
        "default": {
          "description": "The default numeric value.",
          "type": [
            "number",
            "null"
          ]
        },
        "description": {
          "type": [
            "string",
            "null"
          ]
        },
        "max": {
          "description": "Optional inclusive maximum allowed value.",
          "type": [
            "number",
            "null"
          ]
        },
        "min": {
          "description": "Optional inclusive minimum allowed value.",
          "type": [
            "number",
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
        "unit_label": {
          "description": "Optional short label shown after the input (e.g. px, kg).",
          "type": [
            "string",
            "null"
          ]
        }
      },
      "type": "object"
    },
    "type": {
      "description": "The type of the field.",
      "enum": [
        "number"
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
