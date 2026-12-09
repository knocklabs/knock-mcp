// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An in-app guide step within a workflow. References a guide that will be shown to recipients who execute this step. Read more in the [docs](https://docs.knock.app/designing-workflows/channel-step).",
  "properties": {
    "channel_group_key": {
      "description": "The key of the channel group to which the channel step will be sending a notification. Either `channel_key` or `channel_group_key` must be provided, but not both.",
      "type": [
        "string",
        "null"
      ]
    },
    "channel_key": {
      "description": "The key of a specific configured channel instance (e.g., 'knock-email', 'postmark', 'sendgrid-marketing') to send the notification through. Either `channel_key` or `channel_group_key` must be provided, but not both.",
      "type": [
        "string",
        "null"
      ]
    },
    "channel_type": {
      "description": "The type of the channel step. Always `in_app_guide` for in-app guide steps.",
      "enum": [
        "in_app_guide"
      ],
      "type": "string"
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
      "description": "A set of conditions to be evaluated for this channel step.",
      "type": "object"
    },
    "description": {
      "description": "An arbitrary string attached to a workflow step. Useful for adding notes about the workflow for internal purposes.",
      "type": [
        "string",
        "null"
      ]
    },
    "guide_key": {
      "description": "The key of the guide to reference. When a recipient executes this step they are added to the managed audience that backs the guide's workflow-derived targeting.",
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
    "send_windows": {
      "description": "A list of send window objects. Must include one send window object per day of the week.",
      "items": {
        "$ref": "#/$defs/SendWindow"
      },
      "type": [
        "array",
        "null"
      ]
    },
    "type": {
      "description": "The type of the workflow step.",
      "enum": [
        "channel"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "ref",
    "channel_type"
  ],
  "type": "object"
};

export default def;
