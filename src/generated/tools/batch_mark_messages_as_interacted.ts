// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "batch_mark_messages_as_interacted",
  "title": "Mark messages as interacted",
  "description": "Marks the given messages as interacted with by the user. This can include any user action on the message, with optional metadata about the specific interaction. Cannot include more than 5 key-value pairs, must not contain nested data. Read more about message engagement statuses [here](https://docs.knock.app/send-notifications/message-statuses#engagement-status).",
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
        "description": "The message IDs to batch mark as interacted with.",
        "items": {
          "type": "string"
        },
        "type": "array"
      },
      "metadata": {
        "additionalProperties": true,
        "description": "Metadata about the interaction.",
        "type": [
          "object",
          "null"
        ]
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
    "operationId": "batchMarkMessagesAsInteracted",
    "method": "POST",
    "path": "/v1/messages/batch/interacted",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "message_ids",
          "metadata"
        ]
      }
    }
  }
};

export default tool;
