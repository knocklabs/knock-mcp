// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "delete_preference_category",
  "title": "Delete a preference category",
  "description": "Archives a preference category by name.",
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
      "name": {
        "type": "string",
        "description": "The name of the preference category to delete."
      }
    },
    "required": [
      "name"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "deletePreferenceCategory",
    "method": "DELETE",
    "path": "/v1/preference_categories/{name}",
    "args": {
      "path": [
        "name"
      ],
      "query": []
    }
  }
};

export default tool;
