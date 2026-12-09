// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An email step within a workflow. Read more in the [docs](https://docs.knock.app/designing-workflows/channel-step).",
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
    "channel_overrides": {
      "anyOf": [
        {
          "$ref": "#/$defs/EmailChannelSettings"
        },
        {
          "type": "null"
        }
      ],
      "description": "A map of channel overrides for the channel step.",
      "type": "object"
    },
    "channel_type": {
      "description": "The category of channel for this step. Always `email` for email steps. This identifies the type of notification (email, sms, push, etc.) while `channel_key` specifies which configured provider instance to use.",
      "enum": [
        "email"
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
    "template": {
      "$ref": "#/$defs/EmailTemplate"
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
    "template"
  ],
  "type": "object"
};

export default def;
