// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "promote_one_commit",
  "title": "Promote one commit",
  "description": "Promotes one change to the subsequent environment.",
  "toolset": "commits",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "id": {
        "type": "string",
        "description": "The target commit ID to promote to the subsequent environment."
      }
    },
    "required": [
      "id"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "promoteOneCommit",
    "method": "PUT",
    "path": "/v1/commits/{id}/promote",
    "args": {
      "path": [
        "id"
      ],
      "query": []
    }
  }
};

export default tool;
