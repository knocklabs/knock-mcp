// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "discard_workflow_changes",
  "title": "Discard a workflow's uncommitted changes",
  "description": "Discards the uncommitted changes to a workflow in a given environment, returning it to its\nlast committed version. Other environments aren't changed.\n\nReturns the workflow unchanged when it has no uncommitted changes. Returns a 422 when the\nworkflow has never been committed, or can't be changed in the environment.",
  "toolset": "workflows",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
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
      }
    },
    "required": [
      "workflow_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "discardWorkflowChanges",
    "method": "PUT",
    "path": "/v1/workflows/{workflow_key}/discard",
    "args": {
      "path": [
        "workflow_key"
      ],
      "query": [
        "environment",
        "branch"
      ]
    }
  }
};

export default tool;
