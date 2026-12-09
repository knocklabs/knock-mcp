// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "validate_partial",
  "title": "Validate a partial",
  "description": "Validates a partial payload without persisting it.\n\nValidation uses the environment in the request. Accounts that allow writes in\nevery environment can validate in that environment. When writes are limited\nto development, this endpoint accepts the development environment.",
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
      "partial_key"
    ],
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "partial_key": {
        "type": "string",
        "description": "The key of the partial to validate."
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
            "description": "The field types available for the partial. Full schema: call get_tool_schema with {\"tool\": \"validate_partial\", \"field\": \"partial.input_schema\"} before building this value.",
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
      "partial_key": {
        "type": "string",
        "description": "The key of the partial to validate."
      },
      "partial": {
        "$ref": "#/$defs/PartialRequest"
      }
    },
    "required": [
      "partial_key"
    ]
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
    "operationId": "validatePartial",
    "method": "PUT",
    "path": "/v1/partials/{partial_key}/validate",
    "args": {
      "path": [
        "partial_key"
      ],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "partial"
        ]
      }
    }
  }
};

export default tool;
