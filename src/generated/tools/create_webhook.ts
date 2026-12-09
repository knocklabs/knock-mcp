// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "create_webhook",
  "title": "Create a webhook",
  "description": "Creates a new outbound webhook in the given environment. The response includes\nthe `secret_key` which is only revealed at creation time.",
  "toolset": "account",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "webhook": {
        "$ref": "#/$defs/WebhookRequest"
      }
    },
    "$defs": {
      "WebhookRequest": {
        "description": "The request body for creating or updating an outbound webhook.",
        "properties": {
          "active": {
            "description": "Whether the webhook should be active.",
            "type": [
              "boolean",
              "null"
            ]
          },
          "description": {
            "description": "An optional description of the webhook.",
            "type": [
              "string",
              "null"
            ]
          },
          "event_types": {
            "description": "The list of event types that this webhook should be subscribed to, in dotted format (e.g. `message.sent`).",
            "items": {
              "type": "string"
            },
            "type": "array"
          },
          "url": {
            "description": "The URL that the webhook will send events to.",
            "type": "string"
          }
        },
        "required": [
          "url",
          "event_types"
        ],
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "createWebhook",
    "method": "POST",
    "path": "/v1/webhooks",
    "args": {
      "path": [],
      "query": [
        "environment"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "webhook"
        ]
      }
    }
  }
};

export default tool;
