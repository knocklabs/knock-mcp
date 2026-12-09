// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_audience",
  "title": "Upsert an audience",
  "description": "Updates an audience of a given key, or creates a new one if it does not yet exist.",
  "toolset": "audiences",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "audience_key"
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
      "audience_key": {
        "type": "string",
        "description": "The key of the audience to upsert."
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
      "audience": {
        "description": "An audience object with attributes to create or update an audience. Use `type: static` for audiences with explicitly managed members, or `type: dynamic` for audiences with segment-based membership. Full schema: call get_tool_schema with {\"tool\": \"upsert_audience\", \"field\": \"audience\"} before building this value.",
        "type": "object"
      }
    }
  },
  "summarizedFields": [
    "audience"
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
      "audience_key": {
        "type": "string",
        "description": "The key of the audience to upsert."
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
      "audience": {
        "$ref": "#/$defs/AudienceRequest"
      }
    },
    "required": [
      "audience_key"
    ],
    "$defs": {
      "AudienceCondition": {
        "description": "A condition to evaluate for audience membership.",
        "properties": {
          "argument": {
            "description": "The argument to compare against. Can be a static value (string, number, boolean) or a dynamic path expression. For `is_timestamp_between`, a JSON object with ISO 8601 `start` and `end` datetimes, where `start` is before `end`.",
            "type": [
              "string",
              "null"
            ]
          },
          "operator": {
            "description": "The operator to use when evaluating the condition. `is_audience_member` and `is_not_audience_member` can't be used when creating or updating an audience.",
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
          "property": {
            "description": "The property to be evaluated. Properties are dynamic values using path expressions like `recipient.plan` or `recipient.created_at`.",
            "type": "string"
          }
        },
        "required": [
          "property",
          "operator"
        ],
        "type": "object"
      },
      "AudienceRequest": {
        "description": "An audience object with attributes to create or update an audience. Use `type: static` for audiences with explicitly managed members, or `type: dynamic` for audiences with segment-based membership.",
        "oneOf": [
          {
            "$ref": "#/$defs/StaticAudienceRequest"
          },
          {
            "$ref": "#/$defs/DynamicAudienceRequest"
          }
        ],
        "type": "object"
      },
      "DynamicAudienceRequest": {
        "description": "Request body for creating/updating a dynamic audience.",
        "properties": {
          "description": {
            "description": "A description of the audience.",
            "maxLength": 255,
            "type": [
              "string",
              "null"
            ]
          },
          "name": {
            "description": "The name of the audience.",
            "type": "string"
          },
          "segments": {
            "description": "A list of segments that define the dynamic audience membership criteria. Each segment contains one or more conditions joined by AND. Multiple segments are joined by OR. At most 10 segments.",
            "items": {
              "properties": {
                "conditions": {
                  "description": "A list of conditions within this segment, joined by AND. At most 10 conditions.",
                  "items": {
                    "$ref": "#/$defs/AudienceCondition"
                  },
                  "maxItems": 10,
                  "type": "array"
                }
              },
              "required": [
                "conditions"
              ],
              "type": "object"
            },
            "maxItems": 10,
            "type": "array"
          },
          "type": {
            "description": "The type of audience. Set to `dynamic` for dynamic audiences.",
            "enum": [
              "dynamic"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "name"
        ],
        "type": "object"
      },
      "StaticAudienceRequest": {
        "description": "Request body for creating/updating a static audience.",
        "properties": {
          "description": {
            "description": "A description of the audience.",
            "maxLength": 255,
            "type": [
              "string",
              "null"
            ]
          },
          "name": {
            "description": "The name of the audience.",
            "type": "string"
          },
          "type": {
            "description": "The type of audience. Set to `static` for static audiences.",
            "enum": [
              "static"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "name"
        ],
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "upsertAudience",
    "method": "PUT",
    "path": "/v1/audiences/{audience_key}",
    "args": {
      "path": [
        "audience_key"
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
          "audience"
        ]
      }
    }
  }
};

export default tool;
