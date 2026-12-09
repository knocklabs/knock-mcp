// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_preference_category",
  "title": "Upsert a preference category",
  "description": "Creates a preference category by name. If a non-archived category with the same name already exists, returns the existing category.",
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
        "description": "The name of the preference category to upsert."
      }
    },
    "required": [
      "name"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "upsertPreferenceCategory",
    "method": "PUT",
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
