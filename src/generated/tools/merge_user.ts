// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "merge_user",
  "title": "Merge users",
  "description": "Merge two users together, where the user specified with the `from_user_id` param will be merged into the user specified by `user_id`.",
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
      "user_id": {
        "type": "string",
        "description": "The id of the user to merge into."
      },
      "from_user_id": {
        "description": "The user ID to merge from.",
        "type": "string"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "user_id",
      "from_user_id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "mergeUser",
    "method": "POST",
    "path": "/v1/users/{user_id}/merge",
    "args": {
      "path": [
        "user_id"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "from_user_id"
        ]
      }
    }
  }
};

export default tool;
