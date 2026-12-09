// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "send_broadcast",
  "title": "Send a broadcast",
  "description": "Sends a broadcast immediately or schedules it to send at a future time.",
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
      },
      "send_at": {
        "description": "When to send the broadcast. If provided, the broadcast will be scheduled to send at this time. Must be in ISO 8601 UTC format. If not provided, the broadcast will be sent immediately.",
        "format": "date-time",
        "type": "string"
      }
    },
    "required": [
      "broadcast_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "sendBroadcast",
    "method": "PUT",
    "path": "/v1/broadcasts/{broadcast_key}/send",
    "args": {
      "path": [
        "broadcast_key"
      ],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "send_at"
        ]
      }
    }
  }
};

export default tool;
