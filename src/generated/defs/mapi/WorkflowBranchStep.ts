// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A branch function step. Read more in the [docs](https://docs.knock.app/designing-workflows/branch-function).",
  "properties": {
    "branches": {
      "description": "A list of workflow branches to be evaluated.",
      "items": {
        "description": "A branch in a branch step.",
        "properties": {
          "conditions": {
            "anyOf": [
              {
                "$ref": "#/$defs/ConditionGroup"
              },
              {
                "type": "null"
              }
            ],
            "description": "A set of conditions to be evaluated for this branch.",
            "type": "object"
          },
          "name": {
            "description": "The name of the branch.",
            "type": "string"
          },
          "steps": {
            "description": "A list of steps that will be executed if the branch is chosen.",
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
        "type": "object"
      },
      "type": "array"
    },
    "description": {
      "description": "An arbitrary string attached to a workflow step. Useful for adding notes about the workflow for internal purposes.",
      "type": "string"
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
        "branch"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "ref",
    "branches"
  ],
  "type": "object"
};

export default def;
