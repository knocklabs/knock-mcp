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
    "name": {
      "description": "An optional name for the tenant.",
      "type": [
        "string",
        "null"
      ]
    },
    "settings": {
      "description": "The settings for the tenant. Includes branding and preference set.",
      "properties": {
        "branding": {
          "description": "The branding for the tenant.",
          "properties": {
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
  "type": "object"
};

export default def;
