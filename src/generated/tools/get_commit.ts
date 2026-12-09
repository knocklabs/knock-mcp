// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_commit",
  "title": "Get a commit",
  "description": "Retrieve a single commit by its ID.",
  "toolset": "commits",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "id": {
        "format": "uuid",
        "type": "string",
        "description": "The id of the commit to retrieve."
      }
    },
    "required": [
      "id"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getCommit",
    "method": "GET",
    "path": "/v1/commits/{id}",
    "args": {
      "path": [
        "id"
      ],
      "query": []
    }
  }
};

export default tool;
