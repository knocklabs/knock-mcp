// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "additionalProperties": false,
  "description": "Overrides to apply against account branding variables in an email layout, including dark mode-specific values.",
  "properties": {
    "dark_icon_url": {
      "description": "A URL for a dark mode icon override.",
      "type": [
        "string",
        "null"
      ]
    },
    "dark_logo_url": {
      "description": "A URL for a dark mode logo override.",
      "type": [
        "string",
        "null"
      ]
    },
    "dark_primary_color": {
      "description": "The dark mode primary brand color in hex format.",
      "pattern": "^#(?:[A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$",
      "type": [
        "string",
        "null"
      ]
    },
    "dark_primary_color_contrast": {
      "description": "The dark mode contrast color for the primary brand color in hex format.",
      "pattern": "^#(?:[A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$",
      "type": [
        "string",
        "null"
      ]
    },
    "icon_url": {
      "description": "A URL for a light mode icon override.",
      "type": [
        "string",
        "null"
      ]
    },
    "logo_url": {
      "description": "A URL for a light mode logo override.",
      "type": [
        "string",
        "null"
      ]
    },
    "primary_color": {
      "description": "The light mode primary brand color in hex format.",
      "pattern": "^#(?:[A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$",
      "type": [
        "string",
        "null"
      ]
    },
    "primary_color_contrast": {
      "description": "The light mode contrast color for the primary brand color in hex format.",
      "pattern": "^#(?:[A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$",
      "type": [
        "string",
        "null"
      ]
    },
    "primary_text_color": {
      "description": "The light mode primary text color in hex format.",
      "pattern": "^#(?:[A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$",
      "type": [
        "string",
        "null"
      ]
    },
    "secondary_text_color": {
      "description": "The light mode secondary text color in hex format.",
      "pattern": "^#(?:[A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$",
      "type": [
        "string",
        "null"
      ]
    }
  },
  "type": [
    "object",
    "null"
  ]
};

export default def;
