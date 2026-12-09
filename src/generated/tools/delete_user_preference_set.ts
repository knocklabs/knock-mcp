// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "delete_user_preference_set",
  "title": "Delete user preference set",
  "description": "Unsets the preference set for the user, removing it entirely.",
  "toolset": "preferences",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "user_id": {
        "type": "string",
        "description": "The unique identifier of the user."
      },
      "id": {
        "default": "default",
        "type": "string",
        "description": "Unique identifier for the preference set."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "user_id",
      "id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "deleteUserPreferenceSet",
    "method": "DELETE",
    "path": "/v1/users/{user_id}/preferences/{id}",
    "args": {
      "path": [
        "user_id",
        "id"
      ],
      "query": []
    }
  }
};

export default tool;
