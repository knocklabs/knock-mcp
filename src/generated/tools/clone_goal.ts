// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "clone_goal",
  "title": "Clone a goal",
  "description": "Clones a goal into a destination environment.",
  "toolset": "goals",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "goal_key": {
        "type": "string",
        "description": "The key of the source goal to clone."
      },
      "clone": {
        "$ref": "#/$defs/CloneGoalRequest"
      }
    },
    "required": [
      "goal_key"
    ],
    "$defs": {
      "CloneGoalRequest": {
        "description": "The destination key, name, and environment for the cloned goal.",
        "properties": {
          "environment": {
            "description": "The destination environment slug.",
            "type": "string"
          },
          "key": {
            "description": "The key for the cloned goal.",
            "type": "string"
          },
          "name": {
            "description": "The name for the cloned goal.",
            "type": "string"
          }
        },
        "required": [
          "key",
          "name",
          "environment"
        ],
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "cloneGoal",
    "method": "POST",
    "path": "/v1/goals/{goal_key}/clone",
    "args": {
      "path": [
        "goal_key"
      ],
      "query": [
        "environment"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "clone"
        ]
      }
    }
  }
};

export default tool;
