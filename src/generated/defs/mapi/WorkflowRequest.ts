// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A workflow request for upserting a workflow.",
  "properties": {
    "categories": {
      "description": "A list of [categories](https://docs.knock.app/concepts/workflows#workflow-categories) that the workflow belongs to.",
      "items": {
        "type": "string"
      },
      "type": "array"
    },
    "conditions": {
      "anyOf": [
        {
          "$ref": "#/$defs/ConditionGroup"
        },
        {
          "type": "null"
        }
      ],
      "description": "A conditions object that describes one or more conditions to be met for the workflow to be executed. (optional).",
      "type": "object"
    },
    "description": {
      "description": "An arbitrary string attached to a workflow object. Useful for adding notes about the workflow for internal purposes. Maximum of 280 characters allowed.",
      "type": "string"
    },
    "exit_criteria": {
      "$ref": "#/$defs/ExitCriteria"
    },
    "name": {
      "description": "A name for the workflow. Must be at maximum 255 characters in length.",
      "type": "string"
    },
    "settings": {
      "description": "A map of workflow settings.",
      "properties": {
        "is_commercial": {
          "description": "Whether the workflow is commercial. Defaults to false.",
          "type": "boolean"
        },
        "override_preferences": {
          "description": "Whether to ignore recipient preferences for a given type of notification. If true, will send for every channel in the workflow even if the recipient has opted out of a certain kind. Defaults to false.",
          "type": "boolean"
        }
      },
      "type": "object"
    },
    "steps": {
      "description": "A list of workflow step objects in the workflow.",
      "items": {
        "$ref": "#/$defs/WorkflowStep"
      },
      "type": "array"
    },
    "tags": {
      "description": "Use tags to organize resources internally within your account. For example, by team or product area.",
      "items": {
        "type": "string"
      },
      "type": "array"
    },
    "trigger_data_json_schema": {
      "additionalProperties": true,
      "description": "A JSON schema for the expected structure of the workflow trigger's `data` payload (available in templates as `{{ data.field_name }}`). Used to validate trigger requests. Read more in the [docs](https://docs.knock.app/developer-tools/validating-trigger-data).",
      "type": "object"
    },
    "trigger_events": {
      "description": "Events that automatically trigger this workflow: audience triggers (a user enters an audience) or source event triggers (an event is received from an integration source). All entries must share the same `type`. Omit or pass an empty list for workflows triggered via the API.",
      "items": {
        "$ref": "#/$defs/WorkflowTriggerEvents"
      },
      "type": "array"
    },
    "trigger_frequency": {
      "description": "The frequency at which the workflow should be triggered. One of: `once_per_recipient`, `once_per_recipient_per_tenant`, `every_trigger`. Defaults to `every_trigger`. Read more in [docs](https://docs.knock.app/send-notifications/triggering-workflows/overview#controlling-workflow-trigger-frequency).",
      "enum": [
        "every_trigger",
        "once_per_recipient",
        "once_per_recipient_per_tenant"
      ],
      "type": "string"
    }
  },
  "required": [
    "name",
    "steps"
  ],
  "type": "object"
};

export default def;
