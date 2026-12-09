// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_channel",
  "title": "Get a channel",
  "description": "Returns a channel with all environment-specific settings. Secret values in provider settings are obfuscated unless they are Liquid templates (e.g., `{{ vars.api_key }}`).",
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
      "channel_key": {
        "type": "string",
        "description": "The key of the channel to retrieve."
      }
    },
    "required": [
      "channel_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getChannel",
    "method": "GET",
    "path": "/v1/channels/{channel_key}",
    "args": {
      "path": [
        "channel_key"
      ],
      "query": []
    }
  }
};

export default tool;
