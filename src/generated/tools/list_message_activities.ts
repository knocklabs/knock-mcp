// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_message_activities",
  "title": "List activities",
  "description": "Returns a paginated list of activities for the specified message.",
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
        "description": "The ID of the message to fetch activities for."
      },
      "trigger_data": {
        "type": "string",
        "description": "The trigger data to filter activities by."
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
    "operationId": "listMessageActivities",
    "method": "GET",
    "path": "/v1/messages/{message_id}/activities",
    "args": {
      "path": [
        "message_id"
      ],
      "query": [
        "trigger_data",
        "after",
        "before",
        "page_size"
      ]
    }
  }
};

export default tool;
