// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_tags",
  "title": "List tags",
  "description": "Returns all tags in the project's catalog, ordered by name. Tags are project-scoped and not tied to an environment.",
  "toolset": "account",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {}
  },
  "request": {
    "api": "mapi",
    "operationId": "listTags",
    "method": "GET",
    "path": "/v1/tags",
    "args": {
      "path": [],
      "query": []
    }
  }
};

export default tool;
