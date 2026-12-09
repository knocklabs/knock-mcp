// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "delete_schedules",
  "title": "Delete schedules",
  "description": "Permanently deletes one or more schedules identified by the provided schedule IDs. This operation cannot be undone.",
  "toolset": "schedules",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "schedule_ids": {
        "description": "A list of schedule IDs.",
        "items": {
          "description": "Unique identifier for the schedule.",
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
      "schedule_ids"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "deleteSchedules",
    "method": "DELETE",
    "path": "/v1/schedules",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "schedule_ids"
        ]
      }
    }
  }
};

export default tool;
