// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_reusable_request",
  "title": "Upsert a reusable request",
  "description": "Updates a reusable request of a given key, or creates a new one if it does not yet exist.\n\nThe write targets the environment in the request. Accounts that allow writes in\nevery environment can create and update in that environment. Pass force to\nwrite outside the request's origin environment. When writes are limited to\ndevelopment, this endpoint accepts the development environment unless force\nis set.",
  "toolset": "reusable_requests",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "reusable_request_key"
    ],
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "reusable_request_key": {
        "type": "string",
        "description": "The key of the reusable request to upsert."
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
      "reusable_request": {
        "type": "object",
        "description": "A reusable request object with attributes to update or create a reusable request.",
        "required": [
          "type",
          "settings"
        ],
        "properties": {
          "conditions": {
            "description": "Conditions that must be met before the request runs. Full schema: call get_tool_schema with {\"tool\": \"upsert_reusable_request\", \"field\": \"reusable_request.conditions\"} before building this value.",
            "type": [
              "object",
              "null"
            ]
          },
          "description": {
            "description": "An internal note about the reusable request.",
            "type": [
              "string",
              "null"
            ]
          },
          "name": {
            "description": "A name for the reusable request.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "The HTTP request a reusable request runs. Full schema: call get_tool_schema with {\"tool\": \"upsert_reusable_request\", \"field\": \"reusable_request.settings\"} before building this value.",
            "type": "object"
          },
          "type": {
            "description": "The reusable request type. Only http_fetch is supported.",
            "enum": [
              "http_fetch"
            ],
            "type": "string"
          }
        }
      }
    }
  },
  "summarizedFields": [
    "reusable_request.conditions",
    "reusable_request.settings"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "reusable_request_key": {
        "type": "string",
        "description": "The key of the reusable request to upsert."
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
      "reusable_request": {
        "$ref": "#/$defs/ReusableRequestRequest"
      }
    },
    "required": [
      "reusable_request_key"
    ]
  },
  "definitions": [
    "Condition",
    "ConditionGroup",
    "ConditionGroupAllMatch",
    "ConditionGroupAnyMatch",
    "ReusableRequestRequest",
    "ReusableRequestSettings"
  ],
  "request": {
    "api": "mapi",
    "operationId": "upsertReusableRequest",
    "method": "PUT",
    "path": "/v1/reusable_requests/{reusable_request_key}",
    "args": {
      "path": [
        "reusable_request_key"
      ],
      "query": [
        "environment",
        "branch",
        "force",
        "commit",
        "commit_message",
        "allow_empty"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "reusable_request"
        ]
      }
    }
  }
};

export default tool;
