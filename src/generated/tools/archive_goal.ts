// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "archive_goal",
  "title": "Archive a goal",
  "description": "Archives a given goal in this environment. Refuses if a workflow, guide, or broadcast in this environment is attached to the goal.",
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
        "description": "The key of the goal to archive."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "goal_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "archiveGoal",
    "method": "DELETE",
    "path": "/v1/goals/{goal_key}",
    "args": {
      "path": [
        "goal_key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
