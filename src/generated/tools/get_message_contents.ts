// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_message_contents",
  "title": "Get message content",
  "description": "Returns the fully rendered contents of a message, where the response depends on which channel the message was sent through.",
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
        "description": "The ID of the message to fetch contents of."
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
    "operationId": "getMessageContents",
    "method": "GET",
    "path": "/v1/messages/{message_id}/content",
    "args": {
      "path": [
        "message_id"
      ],
      "query": []
    }
  }
};

export default tool;
