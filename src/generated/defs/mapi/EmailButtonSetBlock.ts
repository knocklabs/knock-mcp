// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A button set block in an email template.",
  "properties": {
    "buttons": {
      "description": "A list of buttons in the button set.",
      "items": {
        "$ref": "#/$defs/EmailButtonSetBlockButton"
      },
      "type": "array"
    },
    "id": {
      "description": "The ID of the block.",
      "format": "uuid",
      "type": "string"
    },
    "layout_attrs": {
      "description": "The layout attributes of the block.",
      "properties": {
        "column_gap": {
          "description": "The column_gap layout attribute of the block.",
          "type": "integer"
        },
        "horizontal_align": {
          "description": "The horizontal alignment of the block.",
          "enum": [
            "left",
            "center",
            "right"
          ],
          "type": "string"
        },
        "padding_bottom": {
          "description": "The padding_bottom layout attribute of the block.",
          "type": "integer"
        },
        "padding_left": {
          "description": "The padding_left layout attribute of the block.",
          "type": "integer"
        },
        "padding_right": {
          "description": "The padding_right layout attribute of the block.",
          "type": "integer"
        },
        "padding_top": {
          "description": "The padding_top layout attribute of the block.",
          "type": "integer"
        }
      },
      "required": [
        "padding_top",
        "padding_right",
        "padding_bottom",
        "padding_left",
        "horizontal_align",
        "column_gap"
      ],
      "type": "object"
    },
    "type": {
      "description": "The type of the block.",
      "enum": [
        "button_set"
      ],
      "type": "string"
    },
    "version": {
      "description": "The version of the block schema. This is automatically managed by Knock and should not be set manually. Currently all blocks are at version 1.",
      "type": "integer"
    }
  },
  "required": [
    "type",
    "buttons"
  ],
  "type": "object"
};

export default def;
