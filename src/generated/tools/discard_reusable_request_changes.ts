// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "discard_reusable_request_changes",
  "title": "Discard a reusable request's uncommitted changes",
  "description": "Discards the uncommitted changes to a reusable request in a given environment, returning it\nto its last committed version. Other environments aren't changed.\n\nReturns the reusable request unchanged when it has no uncommitted changes. Returns a 422 when\nthe reusable request has never been committed, or can't be changed in the environment.",
  "toolset": "reusable_requests",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "reusable_request_key": {
        "type": "string",
        "description": "The key of the reusable request."
      }
    },
    "required": [
      "reusable_request_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "discardReusableRequestChanges",
    "method": "PUT",
    "path": "/v1/reusable_requests/{reusable_request_key}/discard",
    "args": {
      "path": [
        "reusable_request_key"
      ],
      "query": [
        "environment",
        "branch"
      ]
    }
  }
};

export default tool;
