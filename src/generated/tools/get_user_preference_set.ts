// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_user_preference_set",
  "title": "Get user preference set",
  "description": "Retrieves a specific preference set for a user identified by the preference set ID.",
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
      "id": {
        "default": "default",
        "type": "string",
        "description": "Unique identifier for the preference set."
      },
      "tenant": {
        "type": "string",
        "description": "The unique identifier for the tenant."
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
    "operationId": "getUserPreferenceSet",
    "method": "GET",
    "path": "/v1/users/{user_id}/preferences/{id}",
    "args": {
      "path": [
        "user_id",
        "id"
      ],
      "query": [
        "tenant"
      ]
    }
  }
};

export default tool;
