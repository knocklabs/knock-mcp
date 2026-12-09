// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "unarchive_message",
  "title": "Unarchive message",
  "description": "Removes a message from the archived state, making it visible in the default message list in the feed again.",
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
    "operationId": "unarchiveMessage",
    "method": "DELETE",
    "path": "/v1/messages/{message_id}/unarchived",
    "args": {
      "path": [
        "message_id"
      ],
      "query": []
    }
  }
};

export default tool;
