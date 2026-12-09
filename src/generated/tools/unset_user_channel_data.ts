// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "unset_user_channel_data",
  "title": "Unset channel data",
  "description": "Deletes channel data for a specific user and channel ID.",
  "toolset": "channel_data",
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
      "channel_id": {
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
      "channel_id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "unsetUserChannelData",
    "method": "DELETE",
    "path": "/v1/users/{user_id}/channel_data/{channel_id}",
    "args": {
      "path": [
        "user_id",
        "channel_id"
      ],
      "query": []
    }
  }
};

export default tool;
