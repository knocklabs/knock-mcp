// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A markdown block in an email template.",
  "properties": {
    "content": {
      "description": "The markdown content of the block. Supports Liquid templating with variables like `{{ recipient.name }}`, `{{ actor.name }}`, `{{ vars.app_name }}`, `{{ data.custom_field }}`, and `{{ tenant.name }}`. See the [template variables reference](https://docs.knock.app/designing-workflows/template-editor/variables) for available variables.",
      "type": "string"
    },
    "id": {
      "description": "The ID of the block.",
      "format": "uuid",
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
    "type": {
      "description": "The type of the block.",
      "enum": [
        "markdown"
      ],
      "type": "string"
    },
    "variant": {
      "description": "The flavor of markdown to use for the block.",
      "enum": [
        "default"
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
    "content"
  ],
  "type": "object"
};

export default def;
