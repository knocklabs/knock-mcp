// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_channel_group",
  "title": "Get a channel group",
  "description": "Get a channel group by its key.",
  "toolset": "channels",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "channel_group_key": {
        "type": "string",
        "description": "The key of the channel group to retrieve."
      }
    },
    "required": [
      "channel_group_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getChannelGroup",
    "method": "GET",
    "path": "/v1/channel_groups/{channel_group_key}",
    "args": {
      "path": [
        "channel_group_key"
      ],
      "query": []
    }
  }
};

export default tool;
