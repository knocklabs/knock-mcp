// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_preference_center",
  "title": "Get preference center configuration",
  "description": "Returns the preference center configuration for the given environment.",
  "toolset": "preference_settings",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "getPreferenceCenter",
    "method": "GET",
    "path": "/v1/preference_center",
    "args": {
      "path": [],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
