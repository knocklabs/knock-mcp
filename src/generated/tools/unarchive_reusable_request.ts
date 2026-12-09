// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "unarchive_reusable_request",
  "title": "Unarchive a reusable request",
  "description": "Unarchives a reusable request by key, with every copy archived alongside it in other\nenvironments.\n\nReturns a 404 when the key isn't archived, including when an earlier or concurrent request\nalready restored it. Returns a 422 with the code `key_in_use` when a live reusable request\nuses the key.",
  "toolset": "reusable_requests",
  "annotations": {
    "readOnlyHint": false,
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
      "reusable_request_key": {
        "type": "string",
        "description": "The key of the reusable request to unarchive."
      }
    },
    "required": [
      "reusable_request_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "unarchiveReusableRequest",
    "method": "PUT",
    "path": "/v1/reusable_requests/{reusable_request_key}/unarchive",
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
