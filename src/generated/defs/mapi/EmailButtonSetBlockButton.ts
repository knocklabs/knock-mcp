// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A button in a button set block.",
  "properties": {
    "action": {
      "description": "The action of the button.",
      "type": "string"
    },
    "label": {
      "description": "The label of the button.",
      "type": "string"
    },
    "size_attrs": {
      "description": "The size attributes of the button.",
      "properties": {
        "is_fullwidth": {
          "description": "Whether the button is full width.",
          "type": "boolean"
        },
        "size": {
          "description": "The size of the button.",
          "enum": [
            "sm",
            "md",
            "lg"
          ],
          "type": "string"
        }
      },
      "type": "object"
    },
    "style_attrs": {
      "description": "The style attributes of the button.",
      "properties": {
        "background_color": {
          "description": "The background color of the button.",
          "type": "string"
        },
        "border_color": {
          "description": "The border color of the button.",
          "type": "string"
        },
        "border_radius": {
          "description": "The border radius of the button.",
          "type": "integer"
        },
        "border_width": {
          "description": "The border width of the button.",
          "type": "integer"
        },
        "text_color": {
          "description": "The text color of the button.",
          "type": "string"
        }
      },
      "type": "object"
    },
    "variant": {
      "description": "The variant of the button.",
      "enum": [
        "solid",
        "outline"
      ],
      "type": "string"
    }
  },
  "required": [
    "label",
    "action",
    "variant"
  ],
  "type": "object"
};

export default def;
