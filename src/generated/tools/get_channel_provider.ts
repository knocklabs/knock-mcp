// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_channel_provider",
  "title": "Get a channel provider",
  "description": "Returns a channel provider with the settings it takes. This includes providers that existing\nchannels use but new channels can't, which `listChannelProviders` leaves out. Settings marked\n`secret` are write-only: a channel's secret values are never returned.\n\nReturns a 404 when no provider has the id, or when the provider isn't enabled for the account.",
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
      "provider_id": {
        "type": "string",
        "description": "The id of the channel provider to retrieve, such as `email_sendgrid`."
      }
    },
    "required": [
      "provider_id"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getChannelProvider",
    "method": "GET",
    "path": "/v1/channel_providers/{provider_id}",
    "args": {
      "path": [
        "provider_id"
      ],
      "query": []
    }
  }
};

export default tool;
