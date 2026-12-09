// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "archive_reusable_request",
  "title": "Archive a reusable request",
  "description": "Archives a reusable request by key across all environments.",
  "toolset": "reusable_requests",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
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
      "reusable_request_key": {
        "type": "string",
        "description": "The key of the reusable request to archive."
      }
    },
    "required": [
      "reusable_request_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "archiveReusableRequest",
    "method": "DELETE",
    "path": "/v1/reusable_requests/{reusable_request_key}",
    "args": {
      "path": [
        "reusable_request_key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
