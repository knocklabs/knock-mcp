// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_goal_attachments",
  "title": "List a goal's attachments",
  "description": "Returns the workflows, guides, and broadcasts the goal is attached to in the given environment.",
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
        "description": "The key of the goal."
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
    "operationId": "listGoalAttachments",
    "method": "GET",
    "path": "/v1/goals/{goal_key}/attachments",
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
