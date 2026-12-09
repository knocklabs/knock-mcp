// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "archive_guide",
  "title": "Archive a guide",
  "description": "Archives a given guide across all environments.",
  "toolset": "guides",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "guide_key": {
        "type": "string",
        "description": "The key of the guide to archive."
      }
    },
    "required": [
      "guide_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "archiveGuide",
    "method": "DELETE",
    "path": "/v1/guides/{guide_key}",
    "args": {
      "path": [
        "guide_key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
