// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "unset_object_channel_data",
  "title": "Unset channel data",
  "description": "Unsets the channel data for the specified object and channel.",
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
      "object_id": {
        "type": "string",
        "description": "Unique identifier for the object."
      },
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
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
      "object_id",
      "collection",
      "channel_id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "unsetObjectChannelData",
    "method": "DELETE",
    "path": "/v1/objects/{collection}/{object_id}/channel_data/{channel_id}",
    "args": {
      "path": [
        "object_id",
        "collection",
        "channel_id"
      ],
      "query": []
    }
  }
};

export default tool;
