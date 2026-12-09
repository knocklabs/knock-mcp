// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_user",
  "title": "Get user",
  "description": "Retrieve a specific user by their ID.",
  "toolset": "users",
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
        "description": "The ID of the user to retrieve."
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
    "operationId": "getUser",
    "method": "GET",
    "path": "/v1/users/{user_id}",
    "args": {
      "path": [
        "user_id"
      ],
      "query": []
    }
  }
};

export default tool;
