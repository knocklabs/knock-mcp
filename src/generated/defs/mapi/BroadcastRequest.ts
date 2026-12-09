// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A broadcast request for upserting a broadcast.",
  "properties": {
    "categories": {
      "description": "A list of categories that the broadcast belongs to.",
      "items": {
        "type": "string"
      },
      "type": "array"
    },
    "description": {
      "description": "An arbitrary string attached to a broadcast object. Useful for adding notes about the broadcast for internal purposes. Maximum of 280 characters allowed.",
      "type": "string"
    },
    "name": {
      "description": "A name for the broadcast. Must be at maximum 255 characters in length.",
      "type": "string"
    },
    "scheduled_at": {
      "description": "The timestamp of when the broadcast is scheduled to be sent.",
      "format": "date-time",
      "type": [
        "string",
        "null"
      ]
    },
    "settings": {
      "description": "A map of broadcast settings.",
      "properties": {
        "is_commercial": {
          "description": "Whether the broadcast is commercial. Defaults to true.",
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
      "description": "A list of broadcast step objects in the broadcast. Broadcasts only support channel, branch, and delay steps.",
      "items": {
        "anyOf": [
          {
            "$ref": "#/$defs/WorkflowWebhookStep"
          },
          {
            "$ref": "#/$defs/WorkflowInAppFeedStep"
          },
          {
            "$ref": "#/$defs/WorkflowInAppGuideStep"
          },
          {
            "$ref": "#/$defs/WorkflowChatStep"
          },
          {
            "$ref": "#/$defs/WorkflowSmsStep"
          },
          {
            "$ref": "#/$defs/WorkflowPushStep"
          },
          {
            "$ref": "#/$defs/WorkflowEmailStep"
          },
          {
            "$ref": "#/$defs/WorkflowBranchStep"
          },
          {
            "$ref": "#/$defs/WorkflowDelayStep"
          },
          {
            "$ref": "#/$defs/WorkflowRandomCohortStep"
          }
        ],
        "description": "A step within a broadcast. Each step, regardless of its type, share a common set of core attributes (`type`, `ref`, `name`, `description`, `conditions`).",
        "type": "object"
      },
      "type": "array"
    },
    "tags": {
      "description": "A list of resource tags attached to the broadcast. Tags must exist in the project's tag catalog.",
      "items": {
        "type": "string"
      },
      "type": "array"
    },
    "target_audience_key": {
      "description": "The key of the audience to target for this broadcast.",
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
