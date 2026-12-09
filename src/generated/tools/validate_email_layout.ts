// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "validate_email_layout",
  "title": "Validate email layout",
  "description": "Validates an email layout payload without persisting it.\n\nValidation uses the environment in the request. Accounts that allow writes in\nevery environment can validate in that environment. When writes are limited\nto development, this endpoint accepts the development environment.",
  "toolset": "templates",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "email_layout_key"
    ],
    "properties": {
      "email_layout_key": {
        "type": "string",
        "description": "The key of the email layout to validate."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "email_layout": {
        "type": "object",
        "description": "A request to update or create an email layout.",
        "required": [
          "name",
          "html_layout",
          "text_layout"
        ],
        "properties": {
          "branding_overrides": {
            "description": "Overrides to apply against account branding variables in an email layout, including dark mode-specific values. Full schema: call get_tool_schema with {\"tool\": \"validate_email_layout\", \"field\": \"email_layout.branding_overrides\"} before building this value.",
            "type": [
              "object",
              "null"
            ]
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
        }
      }
    }
  },
  "summarizedFields": [
    "email_layout.branding_overrides"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "email_layout_key": {
        "type": "string",
        "description": "The key of the email layout to validate."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "email_layout": {
        "$ref": "#/$defs/EmailLayoutRequest"
      }
    },
    "required": [
      "email_layout_key"
    ],
    "$defs": {
      "BrandingOverrides": {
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
      },
      "EmailLayoutRequest": {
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
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "validateEmailLayout",
    "method": "PUT",
    "path": "/v1/email_layouts/{email_layout_key}/validate",
    "args": {
      "path": [
        "email_layout_key"
      ],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "email_layout"
        ]
      }
    }
  }
};

export default tool;
