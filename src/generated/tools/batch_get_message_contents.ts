// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "batch_get_message_contents",
  "title": "Batch get message contents",
  "description": "Get the contents of multiple messages in a single request.",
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
      "message_ids": {
        "items": {
          "type": "string"
        },
        "type": "array",
        "description": "The IDs of the messages to fetch contents of."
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
    "operationId": "batchGetMessageContents",
    "method": "GET",
    "path": "/v1/messages/batch/content",
    "args": {
      "path": [],
      "query": [
        "message_ids"
      ]
    }
  }
};

export default tool;
