// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_source_provider",
  "title": "Get a source provider",
  "description": "Returns a source provider template available for creating sources.",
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
        "description": "The source provider key to retrieve."
      },
      "include": {
        "items": {
          "enum": [
            "branding",
            "default_action_mappings",
            "example_payloads",
            "preprocessing_script",
            "static_fields"
          ],
          "type": "string"
        },
        "type": "array",
        "description": "Associated resources to include in the response. Accepts `branding`, `default_action_mappings`, `example_payloads`, `preprocessing_script`, `static_fields`."
      }
    },
    "required": [
      "key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getSourceProvider",
    "method": "GET",
    "path": "/v1/source_providers/{key}",
    "args": {
      "path": [
        "key"
      ],
      "query": [
        "include"
      ]
    }
  }
};

export default tool;
