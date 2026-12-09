// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "archive_audience",
  "title": "Archive an audience",
  "description": "Archives a given audience across all environments.",
  "toolset": "audiences",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "audience_key": {
        "type": "string",
        "description": "The key of the audience to archive."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "audience_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "archiveAudience",
    "method": "DELETE",
    "path": "/v1/audiences/{audience_key}",
    "args": {
      "path": [
        "audience_key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
