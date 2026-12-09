// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_source_providers",
  "title": "List source providers",
  "description": "Returns the source provider templates available for creating sources.",
  "toolset": "data_sources",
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
    "operationId": "listSourceProviders",
    "method": "GET",
    "path": "/v1/source_providers",
    "args": {
      "path": [],
      "query": []
    }
  }
};

export default tool;
