// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_partial",
  "title": "Upsert a partial",
  "description": "Updates a partial of a given key, or creates a new one if it does not yet exist.\n\nThe write targets the environment in the request. Accounts that allow writes in\nevery environment can create and update in that environment. Pass force to\nwrite outside the request's origin environment. When writes are limited to\ndevelopment, this endpoint accepts the development environment unless force\nis set.",
  "toolset": "templates",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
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
        "description": "The key of the partial to upsert."
      },
      "force": {
        "type": "boolean",
        "description": "When set to true, forces the upsert to override existing content regardless of environment restrictions. This bypasses the development-only environment check and origin environment checks."
      },
      "commit": {
        "type": "boolean",
        "description": "Whether to commit the resource at the same time as modifying it."
      },
      "commit_message": {
        "type": "string",
        "description": "The message to commit the resource with, only used if `commit` is `true`."
      },
      "allow_empty": {
        "type": "boolean",
        "description": "When used with commit, creates a new version with identical content and commits it if there are no unpublished changes."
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
            "description": "The field types available for the partial. Full schema: call get_tool_schema with {\"tool\": \"upsert_partial\", \"field\": \"partial.input_schema\"} before building this value.",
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
        "description": "The key of the partial to upsert."
      },
      "force": {
        "type": "boolean",
        "description": "When set to true, forces the upsert to override existing content regardless of environment restrictions. This bypasses the development-only environment check and origin environment checks."
      },
      "commit": {
        "type": "boolean",
        "description": "Whether to commit the resource at the same time as modifying it."
      },
      "commit_message": {
        "type": "string",
        "description": "The message to commit the resource with, only used if `commit` is `true`."
      },
      "allow_empty": {
        "type": "boolean",
        "description": "When used with commit, creates a new version with identical content and commits it if there are no unpublished changes."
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
    "operationId": "upsertPartial",
    "method": "PUT",
    "path": "/v1/partials/{partial_key}",
    "args": {
      "path": [
        "partial_key"
      ],
      "query": [
        "environment",
        "branch",
        "force",
        "commit",
        "commit_message",
        "allow_empty"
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
