// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "generate_preference_center_signed_url",
  "title": "Create preference center signed URL",
  "description": "Generates a signed preference center URL and token for the given user in the current environment.",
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
    "operationId": "generatePreferenceCenterSignedUrl",
    "method": "POST",
    "path": "/v1/users/{user_id}/preference_center/signed_url",
    "args": {
      "path": [
        "user_id"
      ],
      "query": []
    }
  }
};

export default tool;
