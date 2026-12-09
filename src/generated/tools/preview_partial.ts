// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "preview_partial",
  "title": "Preview a partial",
  "description": "Renders a partial in isolation, without requiring the partial to be persisted in Knock.\n\nUseful for iterating on a partial locally and seeing how it renders against\nsample data.",
  "toolset": "templates",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "data": {
        "additionalProperties": true,
        "description": "The data to pass to the partial when rendering. Top-level keys are exposed as variables in the partial template.",
        "type": "object"
      },
      "layout": {
        "description": "Email layout configuration. Only applicable for `html` partials. When omitted, the rendered partial is returned unwrapped.",
        "properties": {
          "key": {
            "description": "The key of an existing email layout to use.",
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
      "partial": {
        "type": "object",
        "description": "A partial object with attributes to update or create a partial.",
        "required": [
          "type",
          "name",
          "content"
        ],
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
            "description": "The field types available for the partial. Full schema: call get_tool_schema with {\"tool\": \"preview_partial\", \"field\": \"partial.input_schema\"} before building this value.",
            "type": "array",
            "items": {
              "type": "object"
            }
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
        }
      }
    }
  },
  "summarizedFields": [
    "partial.input_schema"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "data": {
        "additionalProperties": true,
        "description": "The data to pass to the partial when rendering. Top-level keys are exposed as variables in the partial template.",
        "type": "object"
      },
      "layout": {
        "description": "Email layout configuration. Only applicable for `html` partials. When omitted, the rendered partial is returned unwrapped.",
        "properties": {
          "key": {
            "description": "The key of an existing email layout to use.",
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
      "partial": {
        "$ref": "#/$defs/PartialRequest"
      }
    }
  },
  "definitions": [
    "MessageTypeBooleanField",
    "MessageTypeButtonField",
    "MessageTypeColorField",
    "MessageTypeImageField",
    "MessageTypeJsonField",
    "MessageTypeListField",
    "MessageTypeMarkdownField",
    "MessageTypeMultiSelectField",
    "MessageTypeNumberField",
    "MessageTypeSelectField",
    "MessageTypeTextField",
    "MessageTypeTextareaField",
    "MessageTypeUrlField",
    "PartialRequest"
  ],
  "request": {
    "api": "mapi",
    "operationId": "previewPartial",
    "method": "POST",
    "path": "/v1/partials/preview",
    "args": {
      "path": [],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "data",
          "layout",
          "partial"
        ]
      }
    }
  }
};

export default tool;
