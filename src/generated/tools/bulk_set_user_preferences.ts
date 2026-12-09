// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "bulk_set_user_preferences",
  "title": "Bulk set preferences",
  "description": "Bulk sets the preferences for up to 1,000 users at a time. The preference set `:id` can be either `default` or a `tenant.id`. Learn more about [per-tenant preferences](https://docs.knock.app/preferences/tenant-preferences). Note that this is a destructive operation and will replace any existing users' preferences with the preferences sent.",
  "toolset": "users",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "preferences",
      "user_ids"
    ],
    "properties": {
      "preferences": {
        "type": "object",
        "description": "A preference set to apply in a bulk operation. Always replaces existing preferences for the specified set.",
        "properties": {
          "categories": {
            "description": "An object where the key is the category and the values are the preference settings for that category. Full schema: call get_tool_schema with {\"tool\": \"bulk_set_user_preferences\", \"field\": \"preferences.categories\"} before building this value.",
            "type": [
              "object",
              "null"
            ]
          },
          "channel_types": {
            "description": "An object where the key is the channel type and the values are the preference settings for that channel type. Full schema: call get_tool_schema with {\"tool\": \"bulk_set_user_preferences\", \"field\": \"preferences.channel_types\"} before building this value.",
            "type": [
              "object",
              "null"
            ]
          },
          "channels": {
            "description": "An object where the key is the channel ID and the values are the preference settings for that channel ID. Full schema: call get_tool_schema with {\"tool\": \"bulk_set_user_preferences\", \"field\": \"preferences.channels\"} before building this value.",
            "type": [
              "object",
              "null"
            ]
          },
          "commercial_subscribed": {
            "description": "Whether the recipient is subscribed to commercial communications. When false, the recipient will not receive commercial workflow notifications. Can also be set to a settings object with conditions that are evaluated at notification send time. Full schema: call get_tool_schema with {\"tool\": \"bulk_set_user_preferences\", \"field\": \"preferences.commercial_subscribed\"} before building this value.",
            "type": [
              "boolean",
              "object",
              "null"
            ]
          },
          "id": {
            "description": "Identifier for the preference set to update. Can be `default` or a tenant ID.",
            "type": "string"
          },
          "workflows": {
            "description": "An object where the key is the workflow key and the values are the preference settings for that workflow. Full schema: call get_tool_schema with {\"tool\": \"bulk_set_user_preferences\", \"field\": \"preferences.workflows\"} before building this value.",
            "type": [
              "object",
              "null"
            ]
          }
        }
      },
      "user_ids": {
        "description": "A list of user IDs.",
        "items": {
          "description": "The unique identifier of the user.",
          "type": "string"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    }
  },
  "summarizedFields": [
    "preferences.categories",
    "preferences.channel_types",
    "preferences.channels",
    "preferences.commercial_subscribed",
    "preferences.workflows"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "preferences": {
        "$ref": "#/$defs/BulkPreferenceSetRequest"
      },
      "user_ids": {
        "description": "A list of user IDs.",
        "items": {
          "description": "The unique identifier of the user.",
          "type": "string"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "preferences",
      "user_ids"
    ],
    "$defs": {
      "BulkPreferenceSetRequest": {
        "description": "A preference set to apply in a bulk operation. Always replaces existing preferences for the specified set.",
        "properties": {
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
          "id": {
            "description": "Identifier for the preference set to update. Can be `default` or a tenant ID.",
            "type": "string"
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
          }
        },
        "type": "object"
      },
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
    "operationId": "bulkSetUserPreferences",
    "method": "POST",
    "path": "/v1/users/bulk/preferences",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "preferences",
          "user_ids"
        ]
      }
    }
  }
};

export default tool;
