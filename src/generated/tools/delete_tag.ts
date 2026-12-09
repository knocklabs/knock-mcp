// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "delete_tag",
  "title": "Delete a tag",
  "description": "Deletes a tag by name.",
  "toolset": "account",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "name": {
        "type": "string",
        "description": "The name of the tag to delete."
      }
    },
    "required": [
      "name"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "deleteTag",
    "method": "DELETE",
    "path": "/v1/tags/{name}",
    "args": {
      "path": [
        "name"
      ],
      "query": []
    }
  }
};

export default tool;
