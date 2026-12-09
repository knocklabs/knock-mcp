// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "unarchive_partial",
  "title": "Unarchive a partial",
  "description": "Restores an archived partial by its original key, with every copy archived alongside it in\nother environments. The token needs the `partials:manage` permission in every environment\nthat holds a copy of the archived partial.\n\nWhen the key was archived more than once, the most recent archive in the environment is\nrestored.\n\nReturns a 404 when the key isn't archived in the environment, including when an earlier or\nconcurrent request already restored it. Returns a 422 with the code `key_in_use` when a live\npartial uses the key.",
  "toolset": "templates",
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
      "partial_key": {
        "type": "string",
        "description": "The original key of the archived partial."
      }
    },
    "required": [
      "partial_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "unarchivePartial",
    "method": "PUT",
    "path": "/v1/partials/{partial_key}/unarchive",
    "args": {
      "path": [
        "partial_key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
