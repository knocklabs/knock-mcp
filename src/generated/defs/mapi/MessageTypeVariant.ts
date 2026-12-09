// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A variant of a message type.",
  "properties": {
    "fields": {
      "description": "The field types available for the variant.",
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
    "key": {
      "description": "The unique key string for the variant. Must be at minimum 3 characters and at maximum 255 characters in length. Must be in the format of ^[a-z0-9_-]+$.",
      "type": "string"
    },
    "name": {
      "description": "A name for the variant. Must be at maximum 255 characters in length.",
      "type": "string"
    }
  },
  "required": [
    "key",
    "name",
    "fields"
  ],
  "type": "object"
};

export default def;
