// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_source",
  "title": "Get a source",
  "description": "Returns a source with environment-specific settings, preprocess scripts, and event mappings.",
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
        "description": "The key of the source to retrieve."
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
    "operationId": "getSource",
    "method": "GET",
    "path": "/v1/sources/{key}",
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
