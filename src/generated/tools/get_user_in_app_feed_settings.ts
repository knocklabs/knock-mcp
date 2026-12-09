// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_user_in_app_feed_settings",
  "title": "Get feed settings",
  "description": "Returns the feed settings for a user.",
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
      "user_id": {
        "type": "string",
        "description": "The unique identifier of the user."
      },
      "id": {
        "format": "uuid",
        "type": "string",
        "description": "The unique identifier for the channel."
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
    "operationId": "getUserInAppFeedSettings",
    "method": "GET",
    "path": "/v1/users/{user_id}/feeds/{id}/settings",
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
