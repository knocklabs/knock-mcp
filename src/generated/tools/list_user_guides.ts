// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_user_guides",
  "title": "List guides",
  "description": "Returns a list of eligible in-app guides for a specific user and channel.",
  "toolset": "user_guides",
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
      "channel_id": {
        "format": "uuid",
        "type": "string",
        "description": "The unique identifier for the channel."
      },
      "tenant": {
        "type": "string",
        "description": "The tenant ID to use for targeting and rendering guides."
      },
      "data": {
        "type": "string",
        "description": "The data (JSON encoded object) to use for targeting and rendering guides."
      },
      "type": {
        "type": "string",
        "description": "The type of guides to filter by."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "user_id",
      "channel_id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "listUserGuides",
    "method": "GET",
    "path": "/v1/users/{user_id}/guides/{channel_id}",
    "args": {
      "path": [
        "user_id",
        "channel_id"
      ],
      "query": [
        "tenant",
        "data",
        "type"
      ]
    }
  }
};

export default tool;
