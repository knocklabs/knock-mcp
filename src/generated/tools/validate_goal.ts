// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "validate_goal",
  "title": "Validate a goal",
  "description": "Validates a goal payload without persisting it.",
  "toolset": "goals",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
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
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "goal_key": {
        "type": "string",
        "description": "The key of the goal to validate."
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
            "description": "A goal condition consisting of a polymorphic event and optional match conditions. Full schema: call get_tool_schema with {\"tool\": \"validate_goal\", \"field\": \"goal.condition\"} before building this value.",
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
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "goal_key": {
        "type": "string",
        "description": "The key of the goal to validate."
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
    "operationId": "validateGoal",
    "method": "PUT",
    "path": "/v1/goals/{goal_key}/validate",
    "args": {
      "path": [
        "goal_key"
      ],
      "query": [
        "environment",
        "branch"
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
