// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_sources",
  "title": "List sources",
  "description": "Returns connected sources for the project.",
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
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "include": {
        "items": {
          "enum": [
            "environment_settings"
          ],
          "type": "string"
        },
        "type": "array",
        "description": "Associated resources to include in each source. Accepts `environment_settings`."
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "listSources",
    "method": "GET",
    "path": "/v1/sources",
    "args": {
      "path": [],
      "query": [
        "environment",
        "include"
      ]
    }
  }
};

export default tool;
