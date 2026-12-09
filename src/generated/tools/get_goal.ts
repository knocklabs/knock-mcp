// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_goal",
  "title": "Get a goal",
  "description": "Retrieve a goal by its key in a given environment.",
  "toolset": "goals",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "goal_key": {
        "type": "string",
        "description": "The key of the goal to retrieve."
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
      "goal_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getGoal",
    "method": "GET",
    "path": "/v1/goals/{goal_key}",
    "args": {
      "path": [
        "goal_key"
      ],
      "query": [
        "environment",
        "branch"
      ]
    }
  }
};

export default tool;
