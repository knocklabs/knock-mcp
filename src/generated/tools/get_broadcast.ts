// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_broadcast",
  "title": "Get a broadcast",
  "description": "Get a broadcast by its key in a given environment.",
  "toolset": "broadcasts",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "broadcast_key": {
        "type": "string",
        "description": "The key of the broadcast to retrieve."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      }
    },
    "required": [
      "broadcast_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getBroadcast",
    "method": "GET",
    "path": "/v1/broadcasts/{broadcast_key}",
    "args": {
      "path": [
        "broadcast_key"
      ],
      "query": [
        "environment",
        "branch"
      ]
    }
  }
};

export default tool;
