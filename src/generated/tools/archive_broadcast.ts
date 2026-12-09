// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "archive_broadcast",
  "title": "Archive a broadcast",
  "description": "Archives a broadcast in a given environment. A broadcast lives in one environment, so no\nother environment is changed.\n\nArchiving renames the broadcast's key, so a new broadcast can use the key. It also cancels a\nscheduled send, returning the broadcast to draft, and detaches its goal. A sent broadcast can\nbe archived too. Restore it with the unarchive endpoint, using its original key.\n\nReturns a 404 when no live broadcast has the key, including when it's already archived.",
  "toolset": "broadcasts",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "broadcast_key": {
        "type": "string",
        "description": "The key of the broadcast to archive."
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
    "operationId": "archiveBroadcast",
    "method": "DELETE",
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
