// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A partial block in an email template, used to render a reusable partial component.",
  "properties": {
    "attrs": {
      "additionalProperties": true,
      "description": "The attributes to pass to the partial block.",
      "type": "object"
    },
    "id": {
      "description": "The ID of the block.",
      "format": "uuid",
      "type": "string"
    },
    "key": {
      "description": "The key of the partial block to invoke.",
      "type": "string"
    },
    "layout_attrs": {
      "description": "The layout attributes of the block.",
      "properties": {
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
        "padding_left"
      ],
      "type": "object"
    },
    "name": {
      "description": "The name of the partial block.",
      "type": "string"
    },
    "type": {
      "description": "The type of the block.",
      "enum": [
        "partial"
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
    "name",
    "key",
    "attrs"
  ],
  "type": "object"
};

export default def;
