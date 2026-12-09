// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "bulk_delete_users",
  "title": "Bulk delete users",
  "description": "Permanently deletes up to 1,000 users at a time.",
  "toolset": "users",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "user_ids": {
        "description": "A list of user IDs.",
        "items": {
          "description": "The unique identifier of the user.",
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
      "user_ids"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "bulkDeleteUsers",
    "method": "POST",
    "path": "/v1/users/bulk/delete",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "user_ids"
        ]
      }
    }
  }
};

export default tool;
