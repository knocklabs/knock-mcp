// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_message_delivery_logs",
  "title": "List delivery logs",
  "description": "Returns a paginated list of delivery logs for the specified message.",
  "toolset": "messages",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "message_id": {
        "type": "string",
        "description": "The ID of the message to fetch delivery logs for."
      },
      "after": {
        "type": "string",
        "description": "The cursor to fetch entries after."
      },
      "before": {
        "type": "string",
        "description": "The cursor to fetch entries before."
      },
      "page_size": {
        "type": "integer",
        "description": "The number of items per page (defaults to 50)."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "message_id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "listMessageDeliveryLogs",
    "method": "GET",
    "path": "/v1/messages/{message_id}/delivery_logs",
    "args": {
      "path": [
        "message_id"
      ],
      "query": [
        "after",
        "before",
        "page_size"
      ]
    }
  }
};

export default tool;
