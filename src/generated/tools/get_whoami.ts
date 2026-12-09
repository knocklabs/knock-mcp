// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_whoami",
  "title": "Verify scope",
  "description": "Return information about the current calling scope. Will either be a service token or from an OAuth context.",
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
    "operationId": "getWhoami",
    "method": "GET",
    "path": "/v1/whoami",
    "args": {
      "path": [],
      "query": []
    }
  }
};

export default tool;
