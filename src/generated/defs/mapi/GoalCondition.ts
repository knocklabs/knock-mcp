// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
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
};

export default def;
