// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "cancel_broadcast",
  "title": "Cancel a scheduled broadcast",
  "description": "Cancels sending a scheduled broadcast. The broadcast will return to draft status.",
  "toolset": "broadcasts",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "broadcast_key": {
        "type": "string",
        "description": "The key of the broadcast."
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
    "operationId": "cancelBroadcast",
    "method": "PUT",
    "path": "/v1/broadcasts/{broadcast_key}/cancel",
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
