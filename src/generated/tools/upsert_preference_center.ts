// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_preference_center",
  "title": "Upsert preference center configuration",
  "description": "Creates or updates the preference center configuration for the given environment.",
  "toolset": "preference_settings",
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
      "config": {
        "description": "The preference center configuration document.",
        "type": "object"
      },
      "enabled": {
        "description": "Whether the preference center is enabled for recipients.",
        "type": "boolean"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "upsertPreferenceCenter",
    "method": "PUT",
    "path": "/v1/preference_center",
    "args": {
      "path": [],
      "query": [
        "environment"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "config",
          "enabled"
        ]
      }
    }
  }
};

export default tool;
