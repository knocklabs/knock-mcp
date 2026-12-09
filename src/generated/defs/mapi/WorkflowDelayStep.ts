// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A delay function step. Read more in the [docs](https://docs.knock.app/designing-workflows/delay-function).",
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
      "description": "A set of conditions to be evaluated for this delay step.",
      "type": "object"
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
    "settings": {
      "description": "The settings for the delay step. Set `delay_for` for a fixed delay, `delay_until_field_path` for a dynamic delay, both for a relative delay, or `delay_until_time_windows` to wait until a weekly schedule is open.",
      "properties": {
        "delay_for": {
          "anyOf": [
            {
              "$ref": "#/$defs/Duration"
            },
            {
              "type": "null"
            }
          ],
          "description": "A duration object that describes how long to wait before proceeding to the next step. Must be 365 days or less.",
          "type": "object"
        },
        "delay_until_field_path": {
          "description": "When set will use the path to resolve the delay into a timestamp from the property referenced. The resolved timestamp must be 365 days or less from when the step runs.",
          "type": "string"
        },
        "delay_until_time_windows": {
          "description": "A weekly schedule of when the delay can resume. Must include one window per day, and at least one day must be open. Cannot be combined with `delay_for` or `delay_until_field_path`.",
          "items": {
            "$ref": "#/$defs/DelayTimeWindow"
          },
          "type": [
            "array",
            "null"
          ]
        },
        "workflow_version_mode": {
          "description": "Whether the delay is pinned to the opening workflow version or continues on the latest compatible version when the delay elapses. One of: `pinned` or `latest`. New delay steps default to `latest`. Configs that omit the field hydrate as `pinned`.",
          "enum": [
            "pinned",
            "latest",
            null
          ],
          "type": [
            "string",
            "null"
          ]
        }
      },
      "type": "object"
    },
    "type": {
      "description": "The type of the workflow step.",
      "enum": [
        "delay"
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
