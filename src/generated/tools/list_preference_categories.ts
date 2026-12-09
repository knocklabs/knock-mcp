// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_preference_categories",
  "title": "List preference categories",
  "description": "Returns all preference categories in the project's catalog, ordered by name. Preference categories are project-scoped and not tied to an environment.",
  "toolset": "preference_settings",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {}
  },
  "request": {
    "api": "mapi",
    "operationId": "listPreferenceCategories",
    "method": "GET",
    "path": "/v1/preference_categories",
    "args": {
      "path": [],
      "query": []
    }
  }
};

export default tool;
