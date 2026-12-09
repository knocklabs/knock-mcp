// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_source_status",
  "title": "Get source status",
  "description": "Returns source activity and workflow-trigger mappings that need action in the requested environment.",
  "toolset": "data_sources",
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
        "description": "The key of the source whose status should be retrieved."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getSourceStatus",
    "method": "GET",
    "path": "/v1/sources/{key}/status",
    "args": {
      "path": [
        "key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
