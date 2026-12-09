// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_reusable_request",
  "title": "Get a reusable request",
  "description": "Retrieves a reusable request by its key.",
  "toolset": "reusable_requests",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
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
        "description": "The key of the reusable request to retrieve."
      }
    },
    "required": [
      "reusable_request_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getReusableRequest",
    "method": "GET",
    "path": "/v1/reusable_requests/{reusable_request_key}",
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
