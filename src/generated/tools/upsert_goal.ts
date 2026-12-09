// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_goal",
  "title": "Upsert a goal",
  "description": "Updates a goal of a given key, or creates a new one if it does not yet exist. The goal is published immediately; this endpoint does not accept a commit parameter.",
  "toolset": "goals",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "goal_key"
    ],
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "goal_key": {
        "type": "string",
        "description": "The key of the goal to upsert."
      },
      "goal": {
        "type": "object",
        "description": "A goal payload for upsert or validate.",
        "required": [
          "name",
          "condition"
        ],
        "properties": {
          "condition": {
            "description": "A goal condition consisting of a polymorphic event and optional match conditions. Full schema: call get_tool_schema with {\"tool\": \"upsert_goal\", \"field\": \"goal.condition\"} before building this value.",
            "type": "object"
          },
          "description": {
            "description": "An optional description for the goal. Maximum of 280 characters allowed.",
            "type": [
              "string",
              "null"
            ]
          },
          "name": {
            "description": "A name for the goal. Must be at minimum 1 character and at maximum 255 characters in length.",
            "type": "string"
          }
        }
      }
    }
  },
  "summarizedFields": [
    "goal.condition"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "goal_key": {
        "type": "string",
        "description": "The key of the goal to upsert."
      },
      "goal": {
        "$ref": "#/$defs/GoalRequest"
      }
    },
    "required": [
      "goal_key"
    ]
  },
  "definitions": [
    "Condition",
    "ConditionGroup",
    "ConditionGroupAllMatch",
    "ConditionGroupAnyMatch",
    "GoalCondition",
    "GoalRequest",
    "WorkflowWaitForEventAudienceEvent",
    "WorkflowWaitForEventIntegrationSourceEvent"
  ],
  "request": {
    "api": "mapi",
    "operationId": "upsertGoal",
    "method": "PUT",
    "path": "/v1/goals/{goal_key}",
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
          "goal"
        ]
      }
    }
  }
};

export default tool;
