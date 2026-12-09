// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "mark_message_seen",
  "title": "Mark message as seen",
  "description": "Marks a message as `seen`. This indicates that the user has viewed the message in their feed or inbox. Read more about message engagement statuses [here](https://docs.knock.app/send-notifications/message-statuses#engagement-status).",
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
    "operationId": "markMessageSeen",
    "method": "PUT",
    "path": "/v1/messages/{message_id}/seen",
    "args": {
      "path": [
        "message_id"
      ],
      "query": []
    }
  }
};

export default tool;
