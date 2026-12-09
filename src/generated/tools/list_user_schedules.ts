// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_user_schedules",
  "title": "List user schedules",
  "description": "Returns a paginated list of schedules for a specific user, in descending order.",
  "toolset": "schedules",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "user_id": {
        "type": "string",
        "description": "The user ID to list schedules for."
      },
      "workflow": {
        "type": "string",
        "description": "The workflow key to filter schedules for."
      },
      "tenant": {
        "type": "string",
        "description": "The tenant ID to filter schedules for."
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
      "user_id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "listUserSchedules",
    "method": "GET",
    "path": "/v1/users/{user_id}/schedules",
    "args": {
      "path": [
        "user_id"
      ],
      "query": [
        "workflow",
        "tenant",
        "after",
        "before",
        "page_size"
      ]
    }
  }
};

export default tool;
