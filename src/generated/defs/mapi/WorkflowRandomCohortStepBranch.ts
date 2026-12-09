// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A cohort branch in an experiment step.",
  "properties": {
    "name": {
      "description": "The name of the cohort branch.",
      "type": "string"
    },
    "percentage": {
      "description": "The percentage of recipients to assign to this cohort. Must be between 0 and 100 with at most 1 decimal place. All branch percentages must sum to 100. Sent as a number in requests; returned as a decimal string in responses (e.g. \"50\", \"33.3\").",
      "type": "string"
    },
    "steps": {
      "description": "A list of steps that will be executed for recipients assigned to this cohort.",
      "items": {
        "$ref": "#/$defs/WorkflowStep"
      },
      "type": "array"
    },
    "terminates": {
      "description": "If the workflow should halt at the end of the branch. Defaults to false if not provided.",
      "type": "boolean"
    }
  },
  "required": [
    "percentage"
  ],
  "type": "object"
};

export default def;
