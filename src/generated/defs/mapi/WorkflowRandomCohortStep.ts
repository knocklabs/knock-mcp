// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An experiment step. Deterministically assigns recipients to percentage-based cohorts for A/B testing and experimentation.",
  "properties": {
    "cohort_branches": {
      "description": "A list of cohort branches. Must have between 2 and 10 branches, and percentages must sum to 100.",
      "items": {
        "$ref": "#/$defs/WorkflowRandomCohortStepBranch"
      },
      "type": "array"
    },
    "cohort_key": {
      "description": "The key used to deterministically assign recipients to cohorts. Defaults to the recipient ID if not provided.",
      "type": [
        "string",
        "null"
      ]
    },
    "description": {
      "description": "An arbitrary string attached to a workflow step. Useful for adding notes about the workflow for internal purposes.",
      "type": [
        "string",
        "null"
      ]
    },
    "name": {
      "description": "A name for the workflow step.",
      "type": [
        "string",
        "null"
      ]
    },
    "ref": {
      "description": "The reference key of the workflow step. Must be unique per workflow.",
      "type": "string"
    },
    "type": {
      "description": "The type of step.",
      "enum": [
        "random_cohort"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "ref",
    "cohort_branches"
  ],
  "type": "object"
};

export default def;
