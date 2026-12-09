// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "additionalProperties": true,
  "description": "A tenant to be set in the system. You can supply any additional properties on the tenant object.",
  "properties": {
    "channel_data": {
      "description": "The channel data for the tenant.",
      "oneOf": [
        {
          "type": "null"
        },
        {
          "$ref": "#/$defs/InlineChannelDataRequest"
        }
      ]
    },
    "id": {
      "description": "The unique identifier for the tenant.",
      "type": "string"
    },
    "name": {
      "description": "An optional name for the tenant.",
      "type": [
        "string",
        "null"
      ]
    },
    "preferences": {
      "description": "The preferences for the tenant.",
      "oneOf": [
        {
          "type": "null"
        },
        {
          "$ref": "#/$defs/InlinePreferenceSetRequest"
        }
      ]
    },
    "settings": {
      "description": "The settings for the tenant. Includes branding and preference set.",
      "properties": {
        "branding": {
          "description": "The branding for the tenant.",
          "properties": {
            "dark_icon_url": {
              "description": "The icon URL for the tenant in dark mode. Falls back to `icon_url` if unset.",
              "type": [
                "string",
                "null"
              ]
            },
            "dark_logo_url": {
              "description": "The logo URL for the tenant in dark mode. Falls back to `logo_url` if unset.",
              "type": [
                "string",
                "null"
              ]
            },
            "dark_primary_color": {
              "description": "The primary color for the tenant in dark mode, provided as a hex value. Defaults to `#FFFFFF`.",
              "type": [
                "string",
                "null"
              ]
            },
            "dark_primary_color_contrast": {
              "description": "The primary color contrast for the tenant in dark mode, provided as a hex value. Defaults to `#000000`.",
              "type": [
                "string",
                "null"
              ]
            },
            "icon_url": {
              "description": "The icon URL for the tenant. Must point to a valid image with an image MIME type.",
              "type": [
                "string",
                "null"
              ]
            },
            "logo_url": {
              "description": "The logo URL for the tenant. Must point to a valid image with an image MIME type.",
              "type": [
                "string",
                "null"
              ]
            },
            "primary_color": {
              "description": "The primary color for the tenant, provided as a hex value.",
              "type": [
                "string",
                "null"
              ]
            },
            "primary_color_contrast": {
              "description": "The primary color contrast for the tenant, provided as a hex value.",
              "type": [
                "string",
                "null"
              ]
            }
          },
          "type": "object"
        },
        "preference_set": {
          "description": "The preference set for the tenant. Used to override the default preference set.",
          "oneOf": [
            {
              "type": "null"
            },
            {
              "$ref": "#/$defs/PreferenceSetRequest"
            }
          ]
        }
      },
      "type": "object"
    }
  },
  "required": [
    "id"
  ],
  "type": "object"
};

export default def;
