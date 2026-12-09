// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_translations",
  "title": "List translations",
  "description": "Returns a paginated list of translations available in a given environment. The translations are returned in alphabetical order by locale code.",
  "toolset": "templates",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "locale_code": {
        "type": "string",
        "description": "A specific locale code to filter translations for."
      },
      "namespace": {
        "type": "string",
        "description": "A specific namespace to filter translations for."
      },
      "tenant": {
        "type": "string",
        "description": "A specific tenant to filter translations for."
      },
      "format": {
        "enum": [
          "json",
          "po"
        ],
        "type": "string",
        "description": "Optionally specify the returned content format. Supports 'json' and 'po'. Defaults to 'json'."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "after": {
        "type": "string",
        "description": "The cursor to fetch entries after."
      },
      "before": {
        "type": "string",
        "description": "The cursor to fetch entries before."
      },
      "limit": {
        "type": "integer",
        "description": "The number of entries to fetch per-page."
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "listTranslations",
    "method": "GET",
    "path": "/v1/translations",
    "args": {
      "path": [],
      "query": [
        "locale_code",
        "namespace",
        "tenant",
        "format",
        "environment",
        "branch",
        "after",
        "before",
        "limit"
      ]
    }
  }
};

export default tool;
