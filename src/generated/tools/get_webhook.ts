// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_webhook",
  "title": "Get a webhook",
  "description": "Retrieves a single outbound webhook by its ID.",
  "toolset": "account",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "id": {
        "format": "uuid",
        "type": "string",
        "description": "The ID of the webhook to retrieve."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "id"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getWebhook",
    "method": "GET",
    "path": "/v1/webhooks/{id}",
    "args": {
      "path": [
        "id"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
