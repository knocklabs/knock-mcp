// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "activate_workflow",
  "title": "Activate a workflow",
  "description": "Activates (or deactivates) a workflow in a given environment. Read more in the [docs](https://docs.knock.app/concepts/workflows#workflow-status).\n\nNote: This immediately enables or disables a workflow in a given environment without needing to go through environment promotion.",
  "toolset": "workflows",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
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
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "status": {
        "description": "Whether to activate or deactivate the workflow. Set to `true` by default, which will activate the workflow.",
        "type": "boolean"
      }
    },
    "required": [
      "workflow_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "activateWorkflow",
    "method": "PUT",
    "path": "/v1/workflows/{workflow_key}/activate",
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
          "status"
        ]
      }
    }
  }
};

export default tool;
