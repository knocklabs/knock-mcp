// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_workflow",
  "title": "Get a workflow",
  "description": "Retrieve a workflow by its key in a given environment.",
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
        "description": "The key of the workflow to retrieve."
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
    "operationId": "getWorkflow",
    "method": "GET",
    "path": "/v1/workflows/{workflow_key}",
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
