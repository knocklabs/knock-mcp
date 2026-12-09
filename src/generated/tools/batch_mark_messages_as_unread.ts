// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "batch_mark_messages_as_unread",
  "title": "Mark messages as unread",
  "description": "Marks the given messages as `unread`. This reverses the `read` state. Read more about message engagement statuses [here](https://docs.knock.app/send-notifications/message-statuses#engagement-status).",
  "toolset": "messages",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "message_ids": {
        "description": "The message IDs to update the status of.",
        "items": {
          "description": "The message ID to update the status of.",
          "type": "string"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "message_ids"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "batchMarkMessagesAsUnread",
    "method": "POST",
    "path": "/v1/messages/batch/unread",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "message_ids"
        ]
      }
    }
  }
};

export default tool;
