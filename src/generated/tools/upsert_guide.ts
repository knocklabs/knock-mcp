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
    ],
    "$defs": {
      "Condition": {
        "description": "A condition to be evaluated.",
        "properties": {
          "argument": {
            "description": "The argument to be evaluated. Arguments can be either static values or dynamic properties. Static values will always be JSON decoded so will support strings, lists, objects, numbers, and booleans. Dynamic values should be path expressions.",
            "type": [
              "string",
              "null"
            ]
          },
          "operator": {
            "description": "The operator to use in the evaluation of the condition.",
            "enum": [
              "equal_to",
              "not_equal_to",
              "greater_than",
              "less_than",
              "greater_than_or_equal_to",
              "less_than_or_equal_to",
              "contains",
              "not_contains",
              "contains_all",
              "not_contains_all",
              "is_timestamp_before",
              "is_timestamp_on_or_after",
              "is_timestamp_between",
              "is_between",
              "empty",
              "not_empty",
              "exists",
              "not_exists",
              "is_timestamp",
              "is_timestamp_before_now",
              "is_timestamp_on_or_after_now",
              "is_audience_member",
              "is_not_audience_member"
            ],
            "type": "string"
          },
          "variable": {
            "description": "The variable to be evaluated. Variables can be either static values or dynamic properties. Static values will always be JSON decoded so will support strings, lists, objects, numbers, and booleans. Dynamic values should be path expressions.",
            "type": "string"
          }
        },
        "required": [
          "variable",
          "operator"
        ],
        "type": "object"
      },
      "ConditionGroup": {
        "anyOf": [
          {
            "$ref": "#/$defs/ConditionGroupAllMatch"
          },
          {
            "$ref": "#/$defs/ConditionGroupAnyMatch"
          }
        ],
        "description": "A group of conditions to be evaluated.",
        "type": "object"
      },
      "ConditionGroupAllMatch": {
        "description": "A group of conditions that must all be met.",
        "properties": {
          "all": {
            "description": "A list of conditions.",
            "items": {
              "$ref": "#/$defs/Condition"
            },
            "type": "array"
          }
        },
        "type": "object"
      },
      "ConditionGroupAnyMatch": {
        "description": "A group of conditions that any must be met. Can contain nested alls.",
        "properties": {
          "any": {
            "description": "An array of conditions or nested condition groups to evaluate.",
            "items": {
              "anyOf": [
                {
                  "$ref": "#/$defs/Condition"
                },
                {
                  "$ref": "#/$defs/ConditionGroupAllMatch"
                }
              ],
              "type": "object"
            },
            "type": "array"
          }
        },
        "type": "object"
      },
      "GuideActivationUrlPattern": {
        "description": "A rule that controls when a guide should be shown based on the user's location in the application. At least one of `pathname` or `search` must be provided.",
        "properties": {
          "directive": {
            "default": "allow",
            "description": "Whether to allow or block the guide at the specified location.",
            "enum": [
              "allow",
              "block"
            ],
            "type": "string"
          },
          "pathname": {
            "description": "The URL pathname pattern to match against. Must be a valid URI path.",
            "type": "string"
          },
          "search": {
            "description": "The URL query string pattern to match against (without the leading '?'). Supports URLPattern API syntax.",
            "type": "string"
          }
        },
        "required": [
          "directive"
        ],
        "type": "object"
      },
      "GuideRequest": {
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
      },
      "GuideStep": {
        "description": "A step in a guide that corresponds to a piece of UI and its content.",
        "properties": {
          "name": {
            "description": "A name for the step.",
            "type": "string"
          },
          "ref": {
            "description": "The unique reference string for the step. Must be at minimum 3 characters and at maximum 255 characters in length. Must be in the format of ^[a-z0-9_-]+$.",
            "type": "string"
          },
          "schema_key": {
            "description": "The key of the template schema to use for this step.",
            "type": "string"
          },
          "schema_semver": {
            "description": "The semantic version of the template schema to use.",
            "type": "string"
          },
          "schema_variant_key": {
            "description": "The key of the template schema variant to use.",
            "type": "string"
          },
          "values": {
            "additionalProperties": true,
            "description": "A map of values that make up the step's content. Each value must conform to its respective template schema field settings.",
            "type": "object"
          }
        },
        "required": [
          "ref",
          "schema_key",
          "schema_semver",
          "schema_variant_key"
        ],
        "type": "object"
      }
    }
  },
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
