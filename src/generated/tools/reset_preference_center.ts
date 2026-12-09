// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "reset_preference_center",
  "title": "Reset preference center configuration to default",
  "description": "Resets the preference center configuration for the given environment to the built-in default content. The `enabled` flag is preserved.",
  "toolset": "preference_settings",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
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
    "operationId": "resetPreferenceCenter",
    "method": "PUT",
    "path": "/v1/preference_center/reset",
    "args": {
      "path": [],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
