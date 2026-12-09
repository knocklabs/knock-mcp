// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "update_object_preference_set",
  "title": "Update a preference set",
  "description": "Sets preferences within the given preference set. By default, this is a destructive operation and will replace any existing preferences with the preferences given. Use '__persistence_strategy': 'merge' to merge with existing preferences instead. If no object exists in the current environment for the given `:collection` and `:object_id`, Knock will create the object as part of this request. The preference set `:id` can be either `default` or a `tenant.id`. Learn more about [per-tenant preferences](https://docs.knock.app/preferences/tenant-preferences).",
  "toolset": "preferences",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "object_id",
      "collection",
      "id"
    ],
    "properties": {
      "object_id": {
        "type": "string",
        "description": "Unique identifier for the object."
      },
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "id": {
        "default": "default",
        "type": "string",
        "description": "Unique identifier for the preference set."
      },
      "__persistence_strategy__": {
        "description": "Controls how the preference set is persisted. 'replace' will completely replace the preference set, 'merge' will merge with existing preferences.",
        "enum": [
          "merge",
          "replace"
        ],
        "type": "string"
      },
      "categories": {
        "description": "An object where the key is the category and the values are the preference settings for that category. Full schema: call get_tool_schema with {\"tool\": \"update_object_preference_set\", \"field\": \"categories\"} before building this value.",
        "type": [
          "object",
          "null"
        ]
      },
      "channel_types": {
        "description": "An object where the key is the channel type and the values are the preference settings for that channel type. Full schema: call get_tool_schema with {\"tool\": \"update_object_preference_set\", \"field\": \"channel_types\"} before building this value.",
        "type": [
          "object",
          "null"
        ]
      },
      "channels": {
        "description": "An object where the key is the channel ID and the values are the preference settings for that channel ID. Full schema: call get_tool_schema with {\"tool\": \"update_object_preference_set\", \"field\": \"channels\"} before building this value.",
        "type": [
          "object",
          "null"
        ]
      },
      "commercial_subscribed": {
        "description": "Whether the recipient is subscribed to commercial communications. When false, the recipient will not receive commercial workflow notifications. Can also be set to a settings object with conditions that are evaluated at notification send time. Full schema: call get_tool_schema with {\"tool\": \"update_object_preference_set\", \"field\": \"commercial_subscribed\"} before building this value.",
        "type": [
          "boolean",
          "object",
          "null"
        ]
      },
      "workflows": {
        "description": "An object where the key is the workflow key and the values are the preference settings for that workflow. Full schema: call get_tool_schema with {\"tool\": \"update_object_preference_set\", \"field\": \"workflows\"} before building this value.",
        "type": [
          "object",
          "null"
        ]
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    }
  },
  "summarizedFields": [
    "categories",
    "channel_types",
    "channels",
    "commercial_subscribed",
    "workflows"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "object_id": {
        "type": "string",
        "description": "Unique identifier for the object."
      },
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "id": {
        "default": "default",
        "type": "string",
        "description": "Unique identifier for the preference set."
      },
      "__persistence_strategy__": {
        "description": "Controls how the preference set is persisted. 'replace' will completely replace the preference set, 'merge' will merge with existing preferences.",
        "enum": [
          "merge",
          "replace"
        ],
        "type": "string"
      },
      "categories": {
        "anyOf": [
          {
            "additionalProperties": {
              "$ref": "#/$defs/PreferenceSetWorkflowCategorySetting"
            },
            "description": "An object where the key is the category and the values are the preference settings for that category.",
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "description": "An object where the key is the category and the values are the preference settings for that category."
      },
      "channel_types": {
        "anyOf": [
          {
            "$ref": "#/$defs/PreferenceSetChannelTypes"
          },
          {
            "type": "null"
          }
        ],
        "description": "An object where the key is the channel type and the values are the preference settings for that channel type."
      },
      "channels": {
        "anyOf": [
          {
            "$ref": "#/$defs/PreferenceSetChannels"
          },
          {
            "type": "null"
          }
        ],
        "description": "An object where the key is the channel ID and the values are the preference settings for that channel ID."
      },
      "commercial_subscribed": {
        "anyOf": [
          {
            "type": "boolean"
          },
          {
            "$ref": "#/$defs/PreferenceSetCommercialSubscribedSetting"
          },
          {
            "type": "null"
          }
        ],
        "description": "Whether the recipient is subscribed to commercial communications. When false, the recipient will not receive commercial workflow notifications. Can also be set to a settings object with conditions that are evaluated at notification send time."
      },
      "workflows": {
        "anyOf": [
          {
            "additionalProperties": {
              "$ref": "#/$defs/PreferenceSetWorkflowCategorySetting"
            },
            "description": "An object where the key is the workflow key and the values are the preference settings for that workflow.",
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "description": "An object where the key is the workflow key and the values are the preference settings for that workflow."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "object_id",
      "collection",
      "id"
    ],
    "$defs": {
      "Condition": {
        "description": "A condition to be evaluated.",
        "properties": {
          "argument": {
            "description": "The argument value to compare against in the condition.",
            "type": [
              "string",
              "null"
            ]
          },
          "operator": {
            "description": "The operator to use in the condition evaluation.",
            "enum": [
              "equal_to",
              "not_equal_to",
              "greater_than",
              "less_than",
              "greater_than_or_equal_to",
              "less_than_or_equal_to",
              "contains",
              "not_contains",
              "empty",
              "not_empty",
              "exists",
              "not_exists",
              "contains_all",
              "not_contains_all",
              "is_timestamp",
              "is_not_timestamp",
              "is_timestamp_on_or_after",
              "is_timestamp_before",
              "is_timestamp_on_or_after_date",
              "is_timestamp_before_date",
              "is_timestamp_between",
              "is_between",
              "is_audience_member",
              "is_not_audience_member"
            ],
            "type": "string"
          },
          "variable": {
            "description": "The variable to be evaluated in the condition.",
            "type": "string"
          }
        },
        "required": [
          "variable",
          "operator",
          "argument"
        ],
        "type": "object"
      },
      "PreferenceSetChannelSetting": {
        "description": "A set of settings for a specific channel. Currently, this can only be a list of conditions to apply.",
        "properties": {
          "conditions": {
            "description": "A list of conditions to apply to a specific channel.",
            "items": {
              "$ref": "#/$defs/Condition"
            },
            "type": "array"
          }
        },
        "required": [
          "conditions"
        ],
        "type": "object"
      },
      "PreferenceSetChannelTypeSetting": {
        "description": "A set of settings for a channel type. Currently, this can only be a list of conditions to apply.",
        "properties": {
          "conditions": {
            "description": "A list of conditions to apply to a channel type.",
            "items": {
              "$ref": "#/$defs/Condition"
            },
            "type": "array"
          }
        },
        "required": [
          "conditions"
        ],
        "type": "object"
      },
      "PreferenceSetChannelTypes": {
        "description": "Channel type preferences.",
        "properties": {
          "chat": {
            "description": "Whether the channel type is enabled for the preference set.",
            "oneOf": [
              {
                "type": "boolean"
              },
              {
                "$ref": "#/$defs/PreferenceSetChannelTypeSetting"
              }
            ]
          },
          "email": {
            "description": "Whether the channel type is enabled for the preference set.",
            "oneOf": [
              {
                "type": "boolean"
              },
              {
                "$ref": "#/$defs/PreferenceSetChannelTypeSetting"
              }
            ]
          },
          "http": {
            "description": "Whether the channel type is enabled for the preference set.",
            "oneOf": [
              {
                "type": "boolean"
              },
              {
                "$ref": "#/$defs/PreferenceSetChannelTypeSetting"
              }
            ]
          },
          "in_app_feed": {
            "description": "Whether the channel type is enabled for the preference set.",
            "oneOf": [
              {
                "type": "boolean"
              },
              {
                "$ref": "#/$defs/PreferenceSetChannelTypeSetting"
              }
            ]
          },
          "push": {
            "description": "Whether the channel type is enabled for the preference set.",
            "oneOf": [
              {
                "type": "boolean"
              },
              {
                "$ref": "#/$defs/PreferenceSetChannelTypeSetting"
              }
            ]
          },
          "sms": {
            "description": "Whether the channel type is enabled for the preference set.",
            "oneOf": [
              {
                "type": "boolean"
              },
              {
                "$ref": "#/$defs/PreferenceSetChannelTypeSetting"
              }
            ]
          }
        },
        "type": "object"
      },
      "PreferenceSetChannels": {
        "additionalProperties": {
          "description": "Whether the specific channel (by channel_id) is enabled for the preference set, or a settings object with conditions.",
          "oneOf": [
            {
              "type": "boolean"
            },
            {
              "$ref": "#/$defs/PreferenceSetChannelSetting"
            }
          ]
        },
        "description": "Channel preferences.",
        "type": "object"
      },
      "PreferenceSetCommercialSubscribedSetting": {
        "description": "A set of settings for the commercial subscribed preference. Currently, this can only be a list of conditions to apply.",
        "properties": {
          "conditions": {
            "description": "A list of conditions to apply to the commercial subscribed preference.",
            "items": {
              "$ref": "#/$defs/Condition"
            },
            "type": "array"
          }
        },
        "required": [
          "conditions"
        ],
        "type": "object"
      },
      "PreferenceSetWorkflowCategorySetting": {
        "description": "Workflow or category preferences within a preference set",
        "oneOf": [
          {
            "type": "boolean"
          },
          {
            "description": "The settings object for a workflow or category, where you can specify channel types or conditions.",
            "properties": {
              "channel_types": {
                "anyOf": [
                  {
                    "$ref": "#/$defs/PreferenceSetChannelTypes"
                  },
                  {
                    "type": "null"
                  }
                ],
                "description": "An object where the key is the channel type and the values are the preference settings for that channel type."
              },
              "channels": {
                "anyOf": [
                  {
                    "$ref": "#/$defs/PreferenceSetChannels"
                  },
                  {
                    "type": "null"
                  }
                ],
                "description": "An object where the key is the channel ID and the values are the preference settings for that channel ID."
              },
              "conditions": {
                "description": "A list of conditions to apply to a channel type.",
                "items": {
                  "$ref": "#/$defs/Condition"
                },
                "type": [
                  "array",
                  "null"
                ]
              }
            },
            "type": "object"
          }
        ],
        "type": "object"
      }
    }
  },
  "request": {
    "api": "api",
    "operationId": "updateObjectPreferenceSet",
    "method": "PUT",
    "path": "/v1/objects/{collection}/{object_id}/preferences/{id}",
    "args": {
      "path": [
        "object_id",
        "collection",
        "id"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "__persistence_strategy__",
          "categories",
          "channel_types",
          "channels",
          "commercial_subscribed",
          "workflows"
        ]
      }
    }
  }
};

export default tool;
