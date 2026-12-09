// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_translation",
  "title": "Get translation",
  "description": "Retrieve a translation by its locale and namespace, in a given environment.",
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
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "format": {
        "enum": [
          "json",
          "po"
        ],
        "type": "string",
        "description": "Optionally specify the returned content format. Supports 'json' and 'po'. Defaults to 'json'."
      },
      "namespace": {
        "type": "string",
        "description": "A specific namespace to filter translations for."
      },
      "tenant": {
        "type": "string",
        "description": "A specific tenant to scope the translation to."
      }
    },
    "required": [
      "locale_code"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getTranslation",
    "method": "GET",
    "path": "/v1/translations/{locale_code}",
    "args": {
      "path": [
        "locale_code"
      ],
      "query": [
        "environment",
        "branch",
        "format",
        "namespace",
        "tenant"
      ]
    }
  }
};

export default tool;
