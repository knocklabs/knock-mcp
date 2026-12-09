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
    ],
    "$defs": {
      "Condition": {
        "description": "A condition to be evaluated.",
        "properties": {
          "argument": {
            "description": "The argument to be evaluated. Arguments can be either static values or dynamic properties. Static values will always be JSON decoded so will support strings, lists, objects, numbers, and booleans. Dynamic values should be path expressions.",
            "type": [
              "string",
              "null"
            ]
          },
          "operator": {
            "description": "The operator to use in the evaluation of the condition.",
            "enum": [
              "equal_to",
              "not_equal_to",
              "greater_than",
              "less_than",
              "greater_than_or_equal_to",
              "less_than_or_equal_to",
              "contains",
              "not_contains",
              "contains_all",
              "not_contains_all",
              "is_timestamp_before",
              "is_timestamp_on_or_after",
              "is_timestamp_between",
              "is_between",
              "empty",
              "not_empty",
              "exists",
              "not_exists",
              "is_timestamp",
              "is_timestamp_before_now",
              "is_timestamp_on_or_after_now",
              "is_audience_member",
              "is_not_audience_member"
            ],
            "type": "string"
          },
          "variable": {
            "description": "The variable to be evaluated. Variables can be either static values or dynamic properties. Static values will always be JSON decoded so will support strings, lists, objects, numbers, and booleans. Dynamic values should be path expressions.",
            "type": "string"
          }
        },
        "required": [
          "variable",
          "operator"
        ],
        "type": "object"
      },
      "ConditionGroup": {
        "anyOf": [
          {
            "$ref": "#/$defs/ConditionGroupAllMatch"
          },
          {
            "$ref": "#/$defs/ConditionGroupAnyMatch"
          }
        ],
        "description": "A group of conditions to be evaluated.",
        "type": "object"
      },
      "ConditionGroupAllMatch": {
        "description": "A group of conditions that must all be met.",
        "properties": {
          "all": {
            "description": "A list of conditions.",
            "items": {
              "$ref": "#/$defs/Condition"
            },
            "type": "array"
          }
        },
        "type": "object"
      },
      "ConditionGroupAnyMatch": {
        "description": "A group of conditions that any must be met. Can contain nested alls.",
        "properties": {
          "any": {
            "description": "An array of conditions or nested condition groups to evaluate.",
            "items": {
              "anyOf": [
                {
                  "$ref": "#/$defs/Condition"
                },
                {
                  "$ref": "#/$defs/ConditionGroupAllMatch"
                }
              ],
              "type": "object"
            },
            "type": "array"
          }
        },
        "type": "object"
      },
      "GoalCondition": {
        "description": "A goal condition consisting of a polymorphic event and optional match conditions.",
        "properties": {
          "event": {
            "anyOf": [
              {
                "$ref": "#/$defs/WorkflowWaitForEventIntegrationSourceEvent"
              },
              {
                "$ref": "#/$defs/WorkflowWaitForEventAudienceEvent"
              }
            ],
            "description": "The event to track. Supports integration_source and audience event types.",
            "type": "object"
          },
          "match_conditions": {
            "description": "Optional list of condition groups; each group uses an operator (and/or) with nested conditions.",
            "items": {
              "$ref": "#/$defs/ConditionGroup"
            },
            "type": "array"
          }
        },
        "required": [
          "event"
        ],
        "type": "object"
      },
      "GoalRequest": {
        "description": "A goal payload for upsert or validate.",
        "properties": {
          "condition": {
            "$ref": "#/$defs/GoalCondition"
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
        },
        "required": [
          "name",
          "condition"
        ],
        "type": "object"
      },
      "WorkflowWaitForEventAudienceEvent": {
        "description": "An audience membership event to wait for when a recipient enters or exits an audience.",
        "properties": {
          "audience_key": {
            "description": "The key of the audience to wait for membership changes.",
            "type": "string"
          },
          "event_key": {
            "description": "The audience membership transition to wait for.",
            "enum": [
              "enter",
              "exit"
            ],
            "type": "string"
          },
          "event_type": {
            "description": "The type of event to wait for.",
            "enum": [
              "audience"
            ],
            "type": "string"
          }
        },
        "required": [
          "event_type",
          "event_key",
          "audience_key"
        ],
        "type": "object"
      },
      "WorkflowWaitForEventIntegrationSourceEvent": {
        "description": "An integration source event to wait for.",
        "properties": {
          "event_key": {
            "description": "The name of the event to wait for.",
            "type": "string"
          },
          "event_type": {
            "description": "The type of event to wait for.",
            "enum": [
              "integration_source"
            ],
            "type": "string"
          },
          "integration_source_key": {
            "description": "The key of the integration source that emits the event to wait for.",
            "type": "string"
          },
          "recipient_path": {
            "description": "JSON path into the source event that yields the recipient user ID, for example, body.userId. For legacy sources, use the field name without prefixing body. When omitted, a default will be automatically set.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "event_type",
          "integration_source_key",
          "event_key"
        ],
        "type": "object"
      }
    }
  },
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
