// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "validate_translation",
  "title": "Validate translation",
  "description": "Validates a translation payload without persisting it.\n\nValidation uses the environment in the request. Accounts that allow writes in\nevery environment can validate in that environment. When writes are limited\nto development, this endpoint accepts the development environment.",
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
        "description": "The translation's locale code."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "translation": {
        "$ref": "#/$defs/TranslationRequest"
      }
    },
    "required": [
      "locale_code"
    ],
    "$defs": {
      "TranslationRequest": {
        "description": "A translation object with a content attribute used to update or create a translation.",
        "properties": {
          "content": {
            "description": "A JSON encoded string containing the key-value pairs of translation references and translation strings.",
            "type": "string"
          },
          "format": {
            "description": "Indicates whether content is a JSON encoded object string or a string in the PO format.",
            "enum": [
              "json",
              "po"
            ],
            "type": "string"
          }
        },
        "required": [
          "content",
          "format"
        ],
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "validateTranslation",
    "method": "PUT",
    "path": "/v1/translations/{locale_code}/validate",
    "args": {
      "path": [
        "locale_code"
      ],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "translation"
        ]
      }
    }
  }
};

export default tool;
