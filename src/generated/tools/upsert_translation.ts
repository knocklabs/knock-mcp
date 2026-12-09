// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_translation",
  "title": "Upsert translation",
  "description": "Updates a translation of a given locale code + namespace, or creates a new one if it does not yet exist.\n\nThe write targets the environment in the request. Accounts that allow writes in\nevery environment can create and update in that environment. Pass force to\nwrite outside the request's origin environment. When writes are limited to\ndevelopment, this endpoint accepts the development environment unless force\nis set.",
  "toolset": "templates",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "locale_code": {
        "type": "string",
        "description": "A locale code of the translation."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "namespace": {
        "type": "string",
        "description": "An optional namespace that identifies the translation."
      },
      "tenant": {
        "type": "string",
        "description": "An optional tenant to scope the translation to."
      },
      "format": {
        "enum": [
          "json",
          "po"
        ],
        "type": "string",
        "description": "Optionally specify the returned content format. Supports 'json' and 'po'. Defaults to 'json'."
      },
      "force": {
        "type": "boolean",
        "description": "When set to true, forces the upsert to override existing content regardless of environment restrictions. This bypasses the development-only environment check and origin environment checks."
      },
      "commit": {
        "type": "boolean",
        "description": "Whether to commit the resource at the same time as modifying it."
      },
      "commit_message": {
        "type": "string",
        "description": "The message to commit the resource with, only used if `commit` is `true`."
      },
      "allow_empty": {
        "type": "boolean",
        "description": "When used with commit, creates a new version with identical content and commits it if there are no unpublished changes."
      },
      "translation": {
        "$ref": "#/$defs/TranslationRequest"
      }
    },
    "required": [
      "locale_code",
      "namespace"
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
    "operationId": "upsertTranslation",
    "method": "PUT",
    "path": "/v1/translations/{locale_code}",
    "args": {
      "path": [
        "locale_code"
      ],
      "query": [
        "environment",
        "branch",
        "namespace",
        "tenant",
        "format",
        "force",
        "commit",
        "commit_message",
        "allow_empty"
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
