// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_user_preference_sets",
  "title": "List user preference sets",
  "description": "Retrieves a list of all preference sets for a specific user.",
  "toolset": "preferences",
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
        "description": "The unique identifier of the user."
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
    "operationId": "listUserPreferenceSets",
    "method": "GET",
    "path": "/v1/users/{user_id}/preferences",
    "args": {
      "path": [
        "user_id"
      ],
      "query": []
    }
  }
};

export default tool;
