// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "batch_mark_messages_as_unarchived",
  "title": "Mark messages as unarchived",
  "description": "Marks the given messages as unarchived. This reverses the `archived` state. Archived messages are hidden from the default message list in the feed but can still be accessed and unarchived later.",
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
    "operationId": "batchMarkMessagesAsUnarchived",
    "method": "POST",
    "path": "/v1/messages/batch/unarchived",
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
