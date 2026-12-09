// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "update_webhook",
  "title": "Update a webhook",
  "description": "Updates an existing outbound webhook.",
  "toolset": "account",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "id": {
        "format": "uuid",
        "type": "string",
        "description": "The ID of the webhook to update."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "webhook": {
        "$ref": "#/$defs/WebhookRequest"
      }
    },
    "required": [
      "id"
    ],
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
    "operationId": "updateWebhook",
    "method": "PUT",
    "path": "/v1/webhooks/{id}",
    "args": {
      "path": [
        "id"
      ],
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
