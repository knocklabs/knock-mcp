// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Exits in-flight workflow runs when any entry matches. Each entry is a goal condition. At most five entries.",
  "items": {
    "description": "A goal condition: an event plus, for a source event, optional match conditions.",
    "properties": {
      "event": {
        "anyOf": [
          {
            "$ref": "#/$defs/GoalCompletedEvent"
          },
          {
            "$ref": "#/$defs/ExitCriteriaIntegrationSourceEvent"
          },
          {
            "$ref": "#/$defs/WorkflowWaitForEventAudienceEvent"
          }
        ],
        "description": "The event to track. Supports goal_completed, integration_source, and audience.",
        "type": "object"
      },
      "match_conditions": {
        "description": "Optional list of condition groups. The rule matches when any group matches, and a group matches when all of its conditions match. Only for integration_source. Must be empty for goal_completed and audience.",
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
  "maxItems": 5,
  "type": [
    "array",
    "null"
  ]
};

export default def;
