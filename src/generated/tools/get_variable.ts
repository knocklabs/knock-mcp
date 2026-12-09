// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_variable",
  "title": "Get a variable",
  "description": "Returns a single variable by key with per-environment value overrides.",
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
      "key": {
        "type": "string",
        "description": "The key of the variable to retrieve."
      }
    },
    "required": [
      "key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getVariable",
    "method": "GET",
    "path": "/v1/variables/{key}",
    "args": {
      "path": [
        "key"
      ],
      "query": []
    }
  }
};

export default tool;
