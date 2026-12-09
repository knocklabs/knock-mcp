// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A workflow trigger function step. Read more in the [docs](https://docs.knock.app/designing-workflows/trigger-workflow-function).",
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
      "description": "A set of conditions to be evaluated for this trigger workflow step.",
      "type": "object"
    },
    "description": {
      "description": "A description for the workflow step.",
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
    "settings": {
      "description": "The settings for the workflow trigger workflow step.",
      "properties": {
        "actor": {
          "description": "The actor to trigger the workflow with. Supports liquid.",
          "type": "string"
        },
        "cancellation_key": {
          "description": "The cancellation key to trigger the workflow with. Supports liquid.",
          "type": "string"
        },
        "data": {
          "description": "The data to be supplied to the workflow. Supports liquid.",
          "type": "string"
        },
        "recipients": {
          "description": "The recipients or recipient to trigger the workflow for. Supports liquid.",
          "type": "string"
        },
        "tenant": {
          "description": "The tenant to trigger the workflow with. Supports liquid.",
          "type": "string"
        },
        "workflow_key": {
          "description": "The key of the workflow to trigger. Supports liquid.",
          "type": "string"
        }
      },
      "type": "object"
    },
    "type": {
      "description": "The type of the workflow step.",
      "enum": [
        "trigger_workflow"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "ref",
    "settings"
  ],
  "type": "object"
};

export default def;
