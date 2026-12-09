// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_source_events",
  "title": "List source events",
  "description": "Returns known unique events received by a source in the requested environment.",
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
        "description": "The key of the source whose events should be listed."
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
    "operationId": "listSourceEvents",
    "method": "GET",
    "path": "/v1/sources/{key}/events",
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
