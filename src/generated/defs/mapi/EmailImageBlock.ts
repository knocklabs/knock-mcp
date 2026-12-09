// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An image block in an email template.",
  "properties": {
    "action": {
      "description": "Optional action URL for the image.",
      "type": [
        "string",
        "null"
      ]
    },
    "alt": {
      "description": "Alt text for the image.",
      "type": [
        "string",
        "null"
      ]
    },
    "id": {
      "description": "The ID of the block.",
      "format": "uuid",
      "type": "string"
    },
    "layout_attrs": {
      "description": "The layout attributes of the block.",
      "properties": {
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
        "horizontal_align"
      ],
      "type": "object"
    },
    "style_attrs": {
      "description": "The style attributes of the image.",
      "properties": {
        "width": {
          "description": "The width of the image.",
          "type": "string"
        }
      },
      "type": "object"
    },
    "type": {
      "description": "The type of the block.",
      "enum": [
        "image"
      ],
      "type": "string"
    },
    "url": {
      "description": "The URL of the image to display.",
      "format": "uri",
      "type": "string"
    },
    "version": {
      "description": "The version of the block schema. This is automatically managed by Knock and should not be set manually. Currently all blocks are at version 1.",
      "type": "integer"
    }
  },
  "required": [
    "type",
    "url"
  ],
  "type": "object"
};

export default def;
