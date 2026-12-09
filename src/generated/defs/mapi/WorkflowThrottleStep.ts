// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A throttle function step. Read more in the [docs](https://docs.knock.app/designing-workflows/throttle-function).",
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
      "description": "A conditions object that describes one or more conditions to be met in order for the step to be executed.",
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
      "description": "The settings for the throttle step.",
      "properties": {
        "throttle_key": {
          "description": "The data property to use to throttle notifications per recipient.",
          "type": [
            "string",
            "null"
          ]
        },
        "throttle_limit": {
          "description": "The maximum number of workflows to allow within the duration window. Defaults to 1.",
          "type": [
            "integer",
            "null"
          ]
        },
        "throttle_window": {
          "anyOf": [
            {
              "$ref": "#/$defs/Duration"
            },
            {
              "type": "null"
            }
          ],
          "description": "The duration of the throttle window.",
          "type": [
            "object",
            "null"
          ]
        },
        "throttle_window_field_path": {
          "description": "The data path to resolve a dynamic throttle window. The resolved value must be an ISO-8601 timestamp. See more in the [docs](https://docs.knock.app/designing-workflows/throttle-function#set-a-dynamic-throttle-window).",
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
        "throttle"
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
