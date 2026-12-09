// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_member",
  "title": "Get a member",
  "description": "Returns a single member by their ID.",
  "toolset": "account",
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
        "description": "The ID of the member to retrieve."
      }
    },
    "required": [
      "id"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getMember",
    "method": "GET",
    "path": "/v1/members/{id}",
    "args": {
      "path": [
        "id"
      ],
      "query": []
    }
  }
};

export default tool;
