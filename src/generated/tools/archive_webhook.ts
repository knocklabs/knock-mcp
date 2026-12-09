// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "archive_webhook",
  "title": "Archive a webhook",
  "description": "Archives an outbound webhook.",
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
        "description": "The ID of the webhook to archive."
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
    "operationId": "archiveWebhook",
    "method": "DELETE",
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
