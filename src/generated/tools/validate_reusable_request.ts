// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "validate_reusable_request",
  "title": "Validate a reusable request",
  "description": "Validates a reusable request payload without persisting it.\n\nValidation uses the environment in the request. Accounts that allow writes in\nevery environment can validate in that environment. When writes are limited\nto development, this endpoint accepts the development environment.",
  "toolset": "reusable_requests",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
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
        "description": "The key of the reusable request to validate."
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
            "description": "Conditions that must be met before the request runs. Full schema: call get_tool_schema with {\"tool\": \"validate_reusable_request\", \"field\": \"reusable_request.conditions\"} before building this value.",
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
            "description": "The HTTP request a reusable request runs. Full schema: call get_tool_schema with {\"tool\": \"validate_reusable_request\", \"field\": \"reusable_request.settings\"} before building this value.",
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
        "description": "The key of the reusable request to validate."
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
    "operationId": "validateReusableRequest",
    "method": "PUT",
    "path": "/v1/reusable_requests/{reusable_request_key}/validate",
    "args": {
      "path": [
        "reusable_request_key"
      ],
      "query": [
        "environment",
        "branch"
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
