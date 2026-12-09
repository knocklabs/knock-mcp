// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "attach_goal",
  "title": "Attach a goal",
  "description": "Attaches the goal to a workflow, guide, or broadcast in the given environment, or updates its attribution window. The attachment goes live without a commit: the resource is published in the background, so the response doesn't wait on it. Workflows and guides must have been committed in the environment, and broadcasts must not have been sent. A resource holds one goal, so this replaces any other goal attached to it.",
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
      },
      "attachment": {
        "$ref": "#/$defs/GoalAttachmentRequest"
      }
    },
    "required": [
      "goal_key",
      "resource_type",
      "resource_key"
    ],
    "$defs": {
      "GoalAttachmentRequest": {
        "description": "Settings for the goal attachment.",
        "properties": {
          "attribution_window_days": {
            "description": "The number of days after a message is sent in which a goal completion is attributed to it. Must be between 1 and 30. When omitted, re-saving the attached goal keeps its window; otherwise 7.",
            "maximum": 30,
            "minimum": 1,
            "type": "integer"
          }
        },
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "attachGoal",
    "method": "PUT",
    "path": "/v1/goals/{goal_key}/attachments/{resource_type}/{resource_key}",
    "args": {
      "path": [
        "goal_key",
        "resource_type",
        "resource_key"
      ],
      "query": [
        "environment"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "attachment"
        ]
      }
    }
  }
};

export default tool;
