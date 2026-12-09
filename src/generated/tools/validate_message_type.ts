// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "validate_message_type",
  "title": "Validate message type",
  "description": "Validates a message type payload without persisting it.\n\nWhen the environment is omitted, the account default is used.\nMessage types are an account-shared catalog stored in Development.",
  "toolset": "guides",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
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
        "description": "The key of the message type to validate."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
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
            "description": "The variants of the message type. Full schema: call get_tool_schema with {\"tool\": \"validate_message_type\", \"field\": \"message_type.variants\"} before building this value.",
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
        "description": "The key of the message type to validate."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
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
    "operationId": "validateMessageType",
    "method": "PUT",
    "path": "/v1/message_types/{message_type_key}/validate",
    "args": {
      "path": [
        "message_type_key"
      ],
      "query": [
        "environment",
        "branch"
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
