// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_reusable_request",
  "title": "Upsert a reusable request",
  "description": "Updates a reusable request of a given key, or creates a new one if it does not yet exist.\n\nThe write targets the environment in the request. Accounts that allow writes in\nevery environment can create and update in that environment. Pass force to\nwrite outside the request's origin environment. When writes are limited to\ndevelopment, this endpoint accepts the development environment unless force\nis set.",
  "toolset": "reusable_requests",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "reusable_request_key"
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
      "reusable_request_key": {
        "type": "string",
        "description": "The key of the reusable request to upsert."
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
      "reusable_request": {
        "type": "object",
        "description": "A reusable request object with attributes to update or create a reusable request.",
        "required": [
          "type",
          "settings"
        ],
        "properties": {
          "conditions": {
            "description": "Conditions that must be met before the request runs. Full schema: call get_tool_schema with {\"tool\": \"upsert_reusable_request\", \"field\": \"reusable_request.conditions\"} before building this value.",
            "type": [
              "object",
              "null"
            ]
          },
          "description": {
            "description": "An internal note about the reusable request.",
            "type": [
              "string",
              "null"
            ]
          },
          "name": {
            "description": "A name for the reusable request.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "The HTTP request a reusable request runs. Full schema: call get_tool_schema with {\"tool\": \"upsert_reusable_request\", \"field\": \"reusable_request.settings\"} before building this value.",
            "type": "object"
          },
          "type": {
            "description": "The reusable request type. Only http_fetch is supported.",
            "enum": [
              "http_fetch"
            ],
            "type": "string"
          }
        }
      }
    }
  },
  "summarizedFields": [
    "reusable_request.conditions",
    "reusable_request.settings"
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
      "reusable_request_key": {
        "type": "string",
        "description": "The key of the reusable request to upsert."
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
      "reusable_request": {
        "$ref": "#/$defs/ReusableRequestRequest"
      }
    },
    "required": [
      "reusable_request_key"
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
      "ReusableRequestRequest": {
        "description": "A reusable request object with attributes to update or create a reusable request.",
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
            "description": "Conditions that must be met before the request runs.",
            "type": [
              "object",
              "null"
            ]
          },
          "description": {
            "description": "An internal note about the reusable request.",
            "type": [
              "string",
              "null"
            ]
          },
          "name": {
            "description": "A name for the reusable request.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "$ref": "#/$defs/ReusableRequestSettings"
          },
          "type": {
            "description": "The reusable request type. Only http_fetch is supported.",
            "enum": [
              "http_fetch"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "settings"
        ],
        "type": "object"
      },
      "ReusableRequestSettings": {
        "description": "The HTTP request a reusable request runs.",
        "properties": {
          "body": {
            "description": "The body of the request. Only used for POST or PUT requests.",
            "type": [
              "string",
              "null"
            ]
          },
          "data_input_schema": {
            "additionalProperties": true,
            "description": "A JSON schema for inputs the request accepts.",
            "type": [
              "object",
              "null"
            ]
          },
          "data_input_values_str": {
            "description": "A JSON string of input values for the request.",
            "type": [
              "string",
              "null"
            ]
          },
          "headers": {
            "description": "The headers of the request. Can be a template string or a list of key-value pairs.",
            "oneOf": [
              {
                "description": "A template string that should resolve to a JSON object representing the headers.",
                "type": "string"
              },
              {
                "description": "A list of key-value pairs for the request headers. Each object should contain key and value fields with string values.",
                "items": {
                  "properties": {
                    "key": {
                      "description": "The key of the header.",
                      "type": "string"
                    },
                    "value": {
                      "description": "The value of the header.",
                      "type": "string"
                    }
                  },
                  "required": [
                    "key",
                    "value"
                  ],
                  "type": "object"
                },
                "type": "array"
              }
            ],
            "type": "object"
          },
          "method": {
            "description": "The HTTP method of the request.",
            "enum": [
              "get",
              "post",
              "put",
              "delete",
              "patch"
            ],
            "type": "string"
          },
          "query_params": {
            "description": "The query params of the request. Can be a template string or a list of key-value pairs.",
            "oneOf": [
              {
                "description": "A template string that should resolve to a JSON object representing the query params.",
                "type": "string"
              },
              {
                "description": "A list of key-value pairs for the request query params. Each object should contain key and value fields with string values.",
                "items": {
                  "properties": {
                    "key": {
                      "description": "The key of the query param.",
                      "type": "string"
                    },
                    "value": {
                      "description": "The value of the query param.",
                      "type": "string"
                    }
                  },
                  "required": [
                    "key",
                    "value"
                  ],
                  "type": "object"
                },
                "type": "array"
              }
            ],
            "type": "object"
          },
          "response_path": {
            "description": "A JSON path into the response that is merged into the workflow data.",
            "type": [
              "string",
              "null"
            ]
          },
          "signing_key": {
            "description": "The signing key used to sign the request.",
            "type": [
              "string",
              "null"
            ]
          },
          "url": {
            "description": "The URL of the request.",
            "type": "string"
          }
        },
        "required": [
          "method"
        ],
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "upsertReusableRequest",
    "method": "PUT",
    "path": "/v1/reusable_requests/{reusable_request_key}",
    "args": {
      "path": [
        "reusable_request_key"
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
          "reusable_request"
        ]
      }
    }
  }
};

export default tool;
