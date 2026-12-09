// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "run_test_workflow",
  "title": "Run a workflow",
  "description": "Test-run a workflow in an environment, as the workflow test runner in the dashboard does. To trigger a workflow for real, use trigger_workflow.",
  "toolset": "workflows",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "workflow_key"
    ],
    "properties": {
      "workflow_key": {
        "type": "string",
        "description": "The key of the workflow."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "actor": {
        "description": "The actor to reference in the the workflow run. Full schema: call get_tool_schema with {\"tool\": \"run_test_workflow\", \"field\": \"actor\"} before building this value.",
        "type": "object"
      },
      "cancellation_key": {
        "description": "A key to cancel the workflow run.",
        "type": [
          "string",
          "null"
        ]
      },
      "data": {
        "additionalProperties": true,
        "description": "A map of data to be used in the workflow run. The structure should conform to the workflow's `trigger_data_json_schema` if one is defined. Available in templates as `{{ data.field_name }}`. See [trigger data validation docs](https://docs.knock.app/developer-tools/validating-trigger-data).",
        "type": "object"
      },
      "recipients": {
        "description": "A list of recipients to run the workflow for. Supports user IDs, object references, or inline identify user objects (id + optional email/name). Full schema: call get_tool_schema with {\"tool\": \"run_test_workflow\", \"field\": \"recipients\"} before building this value.",
        "type": "array",
        "items": {
          "type": "object"
        }
      },
      "step_id": {
        "description": "The id of a message-sending channel step to run on its own. Prefer `step_ref`, which takes priority when both are set. Guide steps, legacy in-app steps, and unknown ids are rejected.",
        "format": "uuid",
        "type": [
          "string",
          "null"
        ]
      },
      "step_ref": {
        "description": "When set, runs only the message-sending channel step with this `ref`. Takes priority over `step_id`. Guide steps, legacy in-app steps, and unknown refs are rejected.",
        "type": [
          "string",
          "null"
        ]
      },
      "tenant": {
        "description": "The tenant to associate the workflow run with. Must not contain whitespace.",
        "type": "string"
      }
    }
  },
  "summarizedFields": [
    "actor",
    "recipients"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "workflow_key": {
        "type": "string",
        "description": "The key of the workflow."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "actor": {
        "anyOf": [
          {
            "$ref": "#/$defs/RecipientReference"
          },
          {
            "$ref": "#/$defs/InlineIdentifyUserRequest"
          },
          {
            "type": "null"
          }
        ],
        "description": "The actor to reference in the the workflow run.",
        "type": "object"
      },
      "cancellation_key": {
        "description": "A key to cancel the workflow run.",
        "type": [
          "string",
          "null"
        ]
      },
      "data": {
        "additionalProperties": true,
        "description": "A map of data to be used in the workflow run. The structure should conform to the workflow's `trigger_data_json_schema` if one is defined. Available in templates as `{{ data.field_name }}`. See [trigger data validation docs](https://docs.knock.app/developer-tools/validating-trigger-data).",
        "type": "object"
      },
      "recipients": {
        "description": "A list of recipients to run the workflow for. Supports user IDs, object references, or inline identify user objects (id + optional email/name).",
        "items": {
          "anyOf": [
            {
              "$ref": "#/$defs/RecipientReference"
            },
            {
              "$ref": "#/$defs/InlineIdentifyUserRequest"
            }
          ]
        },
        "type": "array"
      },
      "step_id": {
        "description": "The id of a message-sending channel step to run on its own. Prefer `step_ref`, which takes priority when both are set. Guide steps, legacy in-app steps, and unknown ids are rejected.",
        "format": "uuid",
        "type": [
          "string",
          "null"
        ]
      },
      "step_ref": {
        "description": "When set, runs only the message-sending channel step with this `ref`. Takes priority over `step_id`. Guide steps, legacy in-app steps, and unknown refs are rejected.",
        "type": [
          "string",
          "null"
        ]
      },
      "tenant": {
        "description": "The tenant to associate the workflow run with. Must not contain whitespace.",
        "type": "string"
      }
    },
    "required": [
      "workflow_key"
    ],
    "$defs": {
      "InlineIdentifyUserRequest": {
        "additionalProperties": false,
        "description": "A user recipient with optional identify properties. When email or name are provided, the user is created or updated as part of the workflow run. The collection is always `$users` and should not be sent.",
        "properties": {
          "email": {
            "description": "The email address to set on the user.",
            "type": [
              "string",
              "null"
            ]
          },
          "id": {
            "description": "The ID of the user.",
            "type": "string"
          },
          "name": {
            "description": "The display name to set on the user.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "id"
        ],
        "type": "object"
      },
      "RecipientReference": {
        "description": "A recipient reference, used when referencing a recipient by either their ID (for a user), or by a reference for an object.",
        "oneOf": [
          {
            "description": "A user ID.",
            "type": "string"
          },
          {
            "description": "An object reference.",
            "properties": {
              "collection": {
                "description": "The collection of the object.",
                "type": "string"
              },
              "id": {
                "description": "The ID of the object.",
                "type": "string"
              }
            },
            "required": [
              "id",
              "collection"
            ],
            "type": "object"
          }
        ],
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "runWorkflow",
    "method": "PUT",
    "path": "/v1/workflows/{workflow_key}/run",
    "args": {
      "path": [
        "workflow_key"
      ],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "actor",
          "cancellation_key",
          "data",
          "recipients",
          "step_id",
          "step_ref",
          "tenant"
        ]
      }
    }
  }
};

export default tool;
