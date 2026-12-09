// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "mark_message_interacted",
  "title": "Mark message as interacted",
  "description": "Marks a message as `interacted` with by the user. This can include any user action on the message, with optional metadata about the specific interaction. Cannot include more than 5 key-value pairs, must not contain nested data. Read more about message engagement statuses [here](https://docs.knock.app/send-notifications/message-statuses#engagement-status).",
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
      "message_id": {
        "type": "string",
        "description": "The unique identifier for the message."
      },
      "metadata": {
        "additionalProperties": true,
        "description": "Metadata about the interaction.",
        "type": "object"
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
    "operationId": "markMessageInteracted",
    "method": "PUT",
    "path": "/v1/messages/{message_id}/interacted",
    "args": {
      "path": [
        "message_id"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "metadata"
        ]
      }
    }
  }
};

export default tool;
