// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A request to update or create an email layout.",
  "properties": {
    "branding_overrides": {
      "$ref": "#/$defs/BrandingOverrides"
    },
    "footer_links": {
      "description": "A list of one or more items to show in the footer of the email layout.",
      "items": {
        "properties": {
          "text": {
            "description": "The text to display as the link.",
            "type": "string"
          },
          "url": {
            "description": "The URL to link to.",
            "type": "string"
          }
        },
        "required": [
          "text",
          "url"
        ],
        "type": "object"
      },
      "type": "array"
    },
    "html_layout": {
      "description": "The complete HTML or MJML content of the email layout.",
      "type": "string"
    },
    "is_mjml": {
      "description": "Whether this layout uses MJML format. When true, html_layout must contain <mjml> tags.",
      "type": [
        "boolean",
        "null"
      ]
    },
    "name": {
      "description": "The friendly name of this email layout.",
      "type": "string"
    },
    "text_layout": {
      "description": "The complete plain text content of the email layout.",
      "type": "string"
    }
  },
  "required": [
    "name",
    "html_layout",
    "text_layout"
  ],
  "type": "object"
};

export default def;
