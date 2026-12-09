// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "preview_workflow_template",
  "title": "Preview a workflow template",
  "description": "Generates a rendered template for a given channel step in a workflow.",
  "toolset": "workflows",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "workflow_key": {
        "type": "string",
        "description": "The key of the workflow."
      },
      "step_ref": {
        "type": "string",
        "description": "The reference key of the channel step in the workflow to preview."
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
            "type": "null"
          }
        ],
        "description": "The actor to reference in the the workflow run.",
        "type": "object"
      },
      "data": {
        "additionalProperties": true,
        "description": "The data to pass to the workflow template for rendering.",
        "type": "object"
      },
      "recipient": {
        "$ref": "#/$defs/RecipientReference"
      },
      "tenant": {
        "description": "The tenant to associate the workflow with. Must not contain whitespace.",
        "type": [
          "string",
          "null"
        ]
      }
    },
    "required": [
      "workflow_key",
      "step_ref"
    ],
    "$defs": {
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
    "operationId": "previewWorkflowTemplate",
    "method": "POST",
    "path": "/v1/workflows/{workflow_key}/steps/{step_ref}/preview_template",
    "args": {
      "path": [
        "workflow_key",
        "step_ref"
      ],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "actor",
          "data",
          "recipient",
          "tenant"
        ]
      }
    }
  }
};

export default tool;
