// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "rehearse_source",
  "title": "Rehearse a source event",
  "description": "Sends an arbitrary payload through the source's parse, preprocess, and mapping pipeline in the requested environment. This endpoint cannot be run in production environments.",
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
        "description": "The key of the source to rehearse."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "payload": {
        "additionalProperties": true,
        "description": "An arbitrary payload to send through the source's parse, preprocess, and mapping pipeline.",
        "type": "object"
      }
    },
    "required": [
      "key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "rehearseSource",
    "method": "POST",
    "path": "/v1/sources/{key}/rehearse",
    "args": {
      "path": [
        "key"
      ],
      "query": [
        "environment"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "payload"
        ]
      }
    }
  }
};

export default tool;
