// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A request to create or update a guide.",
  "properties": {
    "activation_url_patterns": {
      "description": "A list of activation url patterns that describe when the guide should be shown.",
      "items": {
        "$ref": "#/$defs/GuideActivationUrlPattern"
      },
      "type": "array"
    },
    "archived_at": {
      "description": "The timestamp of when the guide was archived.",
      "format": "date-time",
      "type": [
        "string",
        "null"
      ]
    },
    "channel_key": {
      "description": "The key of the channel in which the guide exists.",
      "type": "string"
    },
    "deleted_at": {
      "description": "The timestamp of when the guide was deleted.",
      "format": "date-time",
      "type": [
        "string",
        "null"
      ]
    },
    "description": {
      "description": "An arbitrary string attached to a guide object. Useful for adding notes about the guide for internal purposes. Maximum of 280 characters allowed.",
      "type": [
        "string",
        "null"
      ]
    },
    "guide_audience_conditions": {
      "anyOf": [
        {
          "$ref": "#/$defs/ConditionGroup"
        },
        {
          "type": "null"
        }
      ],
      "description": "Read-only. Workflow-derived audience eligibility as a condition group. Each applicable workflow (recorded plus currently referencing) that references this guide via trigger guide step contributes an audience-membership condition; multiple workflows are combined with OR. Omitted when there are no workflow-derived audience conditions.",
      "type": "object"
    },
    "name": {
      "description": "A name for the guide. Must be at maximum 255 characters in length.",
      "type": "string"
    },
    "steps": {
      "description": "A list of guide step objects in the guide.",
      "items": {
        "$ref": "#/$defs/GuideStep"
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
    "target_audience_key": {
      "description": "The key of the target audience for the guide. When not set, will default to targeting all users.",
      "type": [
        "string",
        "null"
      ]
    },
    "target_property_conditions": {
      "anyOf": [
        {
          "$ref": "#/$defs/ConditionGroup"
        },
        {
          "type": "null"
        }
      ],
      "description": "A conditions object that describes one or more conditions to be met for the guide to be shown to an audience member.",
      "type": "object"
    }
  },
  "required": [
    "name",
    "channel_key",
    "steps"
  ],
  "type": "object"
};

export default def;
