// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A partial object with attributes to update or create a partial.",
  "properties": {
    "content": {
      "description": "The partial content.",
      "type": "string"
    },
    "description": {
      "description": "An arbitrary string attached to a partial object. Useful for adding notes about the partial for internal purposes. Maximum of 280 characters allowed.",
      "type": "string"
    },
    "icon_name": {
      "description": "The name of the icon to be used in the visual editor.",
      "type": "string"
    },
    "input_schema": {
      "description": "The field types available for the partial.",
      "items": {
        "anyOf": [
          {
            "$ref": "#/$defs/MessageTypeBooleanField"
          },
          {
            "$ref": "#/$defs/MessageTypeButtonField"
          },
          {
            "$ref": "#/$defs/MessageTypeColorField"
          },
          {
            "$ref": "#/$defs/MessageTypeImageField"
          },
          {
            "$ref": "#/$defs/MessageTypeJsonField"
          },
          {
            "$ref": "#/$defs/MessageTypeListField"
          },
          {
            "$ref": "#/$defs/MessageTypeMarkdownField"
          },
          {
            "$ref": "#/$defs/MessageTypeMultiSelectField"
          },
          {
            "$ref": "#/$defs/MessageTypeNumberField"
          },
          {
            "$ref": "#/$defs/MessageTypeSelectField"
          },
          {
            "$ref": "#/$defs/MessageTypeTextField"
          },
          {
            "$ref": "#/$defs/MessageTypeTextareaField"
          },
          {
            "$ref": "#/$defs/MessageTypeUrlField"
          }
        ],
        "type": "object"
      },
      "type": "array"
    },
    "name": {
      "description": "A name for the partial. Must be at maximum 255 characters in length.",
      "type": "string"
    },
    "type": {
      "description": "The partial type. One of 'html', 'json', 'markdown', 'text'.",
      "enum": [
        "html",
        "text",
        "json",
        "markdown"
      ],
      "type": "string"
    },
    "visual_block_enabled": {
      "description": "Indicates whether the partial can be used in the visual editor. Only applies to HTML partials.",
      "type": "boolean"
    }
  },
  "required": [
    "type",
    "name",
    "content"
  ],
  "type": "object"
};

export default def;
