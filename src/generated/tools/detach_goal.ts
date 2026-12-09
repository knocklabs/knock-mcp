// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "detach_goal",
  "title": "Detach a goal",
  "description": "Detaches the goal from a workflow, guide, or broadcast in the given environment. The change goes live without a commit: the resource is published in the background, so the response doesn't wait on it. Returns 404 when the goal isn't attached to the resource.",
  "toolset": "goals",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "goal_key": {
        "type": "string",
        "description": "The key of the goal."
      },
      "resource_type": {
        "enum": [
          "workflow",
          "guide",
          "broadcast"
        ],
        "type": "string",
        "description": "The type of resource: `workflow`, `guide`, or `broadcast`."
      },
      "resource_key": {
        "type": "string",
        "description": "The key of the workflow, guide, or broadcast."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "goal_key",
      "resource_type",
      "resource_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "detachGoal",
    "method": "DELETE",
    "path": "/v1/goals/{goal_key}/attachments/{resource_type}/{resource_key}",
    "args": {
      "path": [
        "goal_key",
        "resource_type",
        "resource_key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
