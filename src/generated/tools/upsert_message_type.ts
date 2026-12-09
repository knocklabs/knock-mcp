// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_message_type",
  "title": "Upsert message type",
  "description": "Updates a message type, or creates a new one if it does not yet exist.\n\nWhen the environment is omitted, the account default is used.\nMessage types are an account-shared catalog stored in Development. Requests\nagainst other root environments read and write that same catalog.",
  "toolset": "guides",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "message_type_key"
    ],
    "properties": {
      "message_type_key": {
        "type": "string",
        "description": "The key of the message type to upsert."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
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
      "message_type": {
        "type": "object",
        "description": "A request to create a message type.",
        "required": [
          "name",
          "description",
          "preview"
        ],
        "properties": {
          "description": {
            "description": "An arbitrary string attached to a message type object. Useful for adding notes about the message type for internal purposes. Maximum of 280 characters allowed.",
            "type": [
              "string",
              "null"
            ]
          },
          "icon_name": {
            "description": "The icon name of the message type.",
            "type": "string"
          },
          "name": {
            "description": "A name for the message type. Must be at maximum 255 characters in length.",
            "type": "string"
          },
          "preview": {
            "description": "An HTML/liquid template for the message type preview.",
            "type": "string"
          },
          "semver": {
            "description": "The semantic version of the message type.",
            "type": "string"
          },
          "variants": {
            "description": "The variants of the message type. Full schema: call get_tool_schema with {\"tool\": \"upsert_message_type\", \"field\": \"message_type.variants\"} before building this value.",
            "type": "array",
            "items": {
              "type": "object"
            }
          }
        }
      }
    }
  },
  "summarizedFields": [
    "message_type.variants"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "message_type_key": {
        "type": "string",
        "description": "The key of the message type to upsert."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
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
      "message_type": {
        "$ref": "#/$defs/MessageTypeRequest"
      }
    },
    "required": [
      "message_type_key"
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
    "MessageTypeRequest",
    "MessageTypeSelectField",
    "MessageTypeTextField",
    "MessageTypeTextareaField",
    "MessageTypeUrlField",
    "MessageTypeVariant"
  ],
  "request": {
    "api": "mapi",
    "operationId": "upsertMessageType",
    "method": "PUT",
    "path": "/v1/message_types/{message_type_key}",
    "args": {
      "path": [
        "message_type_key"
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
          "message_type"
        ]
      }
    }
  }
};

export default tool;
