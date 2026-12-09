// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_guide",
  "title": "Upsert a guide",
  "description": "Updates a guide of a given key, or creates a new one if it does not yet exist.\n\nThe write targets the environment in the request. Accounts that allow writes in\nevery environment can create and update in that environment. Pass force to\nwrite outside the request's origin environment. When writes are limited to\ndevelopment, this endpoint accepts the development environment unless force\nis set.",
  "toolset": "guides",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "guide_key"
    ],
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "guide_key": {
        "type": "string",
        "description": "The key of the guide to upsert."
      },
      "force": {
        "type": "boolean",
        "description": "When set to true, forces the upsert to override existing content regardless of environment restrictions. This bypasses the development-only environment check and origin environment checks."
      },
      "commit": {
        "type": "boolean",
        "description": "Whether to commit the resource at the same time as modifying it."
      },
      "commit_message": {
        "type": "string",
        "description": "The message to commit the resource with, only used if `commit` is `true`."
      },
      "allow_empty": {
        "type": "boolean",
        "description": "When used with commit, creates a new version with identical content and commits it if there are no unpublished changes."
      },
      "guide": {
        "type": "object",
        "description": "A request to create or update a guide.",
        "required": [
          "name",
          "channel_key",
          "steps"
        ],
        "properties": {
          "activation_url_patterns": {
            "description": "A list of activation url patterns that describe when the guide should be shown. Full schema: call get_tool_schema with {\"tool\": \"upsert_guide\", \"field\": \"guide.activation_url_patterns\"} before building this value.",
            "type": "array",
            "items": {
              "type": "object"
            }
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
            "description": "Read-only. Workflow-derived audience eligibility as a condition group. Each applicable workflow (recorded plus currently referencing) that references this guide via trigger guide step contributes an audience-membership condition; multiple workflows are combined with OR. Omitted when there are no wor… Full schema: call get_tool_schema with {\"tool\": \"upsert_guide\", \"field\": \"guide.guide_audience_conditions\"} before building this value.",
            "type": "object"
          },
          "name": {
            "description": "A name for the guide. Must be at maximum 255 characters in length.",
            "type": "string"
          },
          "steps": {
            "description": "A list of guide step objects in the guide. Full schema: call get_tool_schema with {\"tool\": \"upsert_guide\", \"field\": \"guide.steps\"} before building this value.",
            "type": "array",
            "items": {
              "type": "object"
            }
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
            "description": "A conditions object that describes one or more conditions to be met for the guide to be shown to an audience member. Full schema: call get_tool_schema with {\"tool\": \"upsert_guide\", \"field\": \"guide.target_property_conditions\"} before building this value.",
            "type": "object"
          }
        }
      }
    }
  },
  "summarizedFields": [
    "guide.activation_url_patterns",
    "guide.guide_audience_conditions",
    "guide.steps",
    "guide.target_property_conditions"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "guide_key": {
        "type": "string",
        "description": "The key of the guide to upsert."
      },
      "force": {
        "type": "boolean",
        "description": "When set to true, forces the upsert to override existing content regardless of environment restrictions. This bypasses the development-only environment check and origin environment checks."
      },
      "commit": {
        "type": "boolean",
        "description": "Whether to commit the resource at the same time as modifying it."
      },
      "commit_message": {
        "type": "string",
        "description": "The message to commit the resource with, only used if `commit` is `true`."
      },
      "allow_empty": {
        "type": "boolean",
        "description": "When used with commit, creates a new version with identical content and commits it if there are no unpublished changes."
      },
      "guide": {
        "$ref": "#/$defs/GuideRequest"
      }
    },
    "required": [
      "guide_key"
    ]
  },
  "definitions": [
    "Condition",
    "ConditionGroup",
    "ConditionGroupAllMatch",
    "ConditionGroupAnyMatch",
    "GuideActivationUrlPattern",
    "GuideRequest",
    "GuideStep"
  ],
  "request": {
    "api": "mapi",
    "operationId": "upsertGuide",
    "method": "PUT",
    "path": "/v1/guides/{guide_key}",
    "args": {
      "path": [
        "guide_key"
      ],
      "query": [
        "environment",
        "branch",
        "force",
        "commit",
        "commit_message",
        "allow_empty"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "guide"
        ]
      }
    }
  }
};

export default tool;
