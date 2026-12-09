// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "create_schedules",
  "title": "Create schedules",
  "description": "Creates one or more schedules for a workflow with the specified recipients, timing, and data. Schedules can be one-time or recurring. This endpoint also handles [inline identifications](https://docs.knock.app/managing-recipients/identifying-recipients#inline-identifying-recipients) for the `actor`, `recipient`, and `tenant` fields.",
  "toolset": "schedules",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "workflow",
      "recipients"
    ],
    "properties": {
      "actor": {
        "description": "A map of properties describing a user or an object to identify in Knock and mark as who or what performed the action. Full schema: call get_tool_schema with {\"tool\": \"create_schedules\", \"field\": \"actor\"} before building this value.",
        "type": "object"
      },
      "data": {
        "additionalProperties": true,
        "description": "An optional map of data to pass into the workflow execution. There is a 10MB limit on the size of the full `data` payload. Any individual string value greater than 1024 bytes in length will be [truncated](https://docs.knock.app/developer-tools/api-logs#log-truncation) in your logs.",
        "type": [
          "object",
          "null"
        ]
      },
      "ending_at": {
        "description": "The ending date and time for the schedule.",
        "format": "date-time",
        "type": [
          "string",
          "null"
        ]
      },
      "recipients": {
        "description": "The recipients to set the schedule for. Limited to 100 recipients per request. Full schema: call get_tool_schema with {\"tool\": \"create_schedules\", \"field\": \"recipients\"} before building this value.",
        "type": "array",
        "items": {
          "type": [
            "string",
            "object"
          ]
        }
      },
      "repeats": {
        "description": "The repeat rule for the schedule. Full schema: call get_tool_schema with {\"tool\": \"create_schedules\", \"field\": \"repeats\"} before building this value.",
        "type": "array",
        "items": {
          "type": "object"
        }
      },
      "scheduled_at": {
        "description": "The starting date and time for the schedule.",
        "format": "date-time",
        "type": [
          "string",
          "null"
        ]
      },
      "tenant": {
        "description": "The tenant to trigger the workflow for. Triggering with a tenant will use any tenant-level overrides associated with the tenant object, and all messages produced from workflow runs will be tagged with the tenant. Full schema: call get_tool_schema with {\"tool\": \"create_schedules\", \"field\": \"tenant\"} before building this value.",
        "type": [
          "string",
          "object",
          "null"
        ]
      },
      "workflow": {
        "description": "The key of the workflow.",
        "type": "string"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    }
  },
  "summarizedFields": [
    "actor",
    "recipients",
    "repeats",
    "tenant"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "actor": {
        "description": "A map of properties describing a user or an object to identify in Knock and mark as who or what performed the action.",
        "oneOf": [
          {
            "$ref": "#/$defs/RecipientRequest"
          },
          {
            "type": "null"
          }
        ],
        "type": "object"
      },
      "data": {
        "additionalProperties": true,
        "description": "An optional map of data to pass into the workflow execution. There is a 10MB limit on the size of the full `data` payload. Any individual string value greater than 1024 bytes in length will be [truncated](https://docs.knock.app/developer-tools/api-logs#log-truncation) in your logs.",
        "type": [
          "object",
          "null"
        ]
      },
      "ending_at": {
        "description": "The ending date and time for the schedule.",
        "format": "date-time",
        "type": [
          "string",
          "null"
        ]
      },
      "recipients": {
        "description": "The recipients to set the schedule for. Limited to 100 recipients per request.",
        "items": {
          "$ref": "#/$defs/RecipientRequest"
        },
        "type": "array"
      },
      "repeats": {
        "description": "The repeat rule for the schedule.",
        "items": {
          "$ref": "#/$defs/ScheduleRepeatRule"
        },
        "type": "array"
      },
      "scheduled_at": {
        "description": "The starting date and time for the schedule.",
        "format": "date-time",
        "type": [
          "string",
          "null"
        ]
      },
      "tenant": {
        "anyOf": [
          {
            "$ref": "#/$defs/InlineTenantRequest"
          },
          {
            "type": "null"
          }
        ],
        "description": "The tenant to trigger the workflow for. Triggering with a tenant will use any tenant-level overrides associated with the tenant object, and all messages produced from workflow runs will be tagged with the tenant."
      },
      "workflow": {
        "description": "The key of the workflow.",
        "type": "string"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "workflow",
      "recipients"
    ],
    "$defs": {
      "AWSSNSPushChannelDataDevicesOnly": {
        "description": "AWS SNS push channel data.",
        "properties": {
          "devices": {
            "description": "A list of devices. Each device contains a target_arn, and optionally a locale and timezone.",
            "items": {
              "properties": {
                "locale": {
                  "description": "The locale of the object. Used for [message localization](https://docs.knock.app/concepts/translations).",
                  "type": [
                    "string",
                    "null"
                  ]
                },
                "target_arn": {
                  "description": "The ARN of a platform endpoint associated with a platform application and a device token. See [Setting up an Amazon SNS platform endpoint for mobile notifications](https://docs.aws.amazon.com/sns/latest/dg/mobile-platform-endpoint.html).",
                  "type": "string"
                },
                "timezone": {
                  "description": "The timezone of the object. Must be a valid [tz database time zone string](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones). Used for [recurring schedules](https://docs.knock.app/concepts/schedules#scheduling-workflows-with-recurring-schedules-for-recipients).",
                  "type": [
                    "string",
                    "null"
                  ]
                }
              },
              "required": [
                "target_arn"
              ],
              "type": "object"
            },
            "type": "array"
          }
        },
        "required": [
          "devices"
        ],
        "type": "object"
      },
      "AWSSNSPushChannelDataTargetARNsOnly": {
        "description": "AWS SNS push channel data.",
        "properties": {
          "target_arns": {
            "description": "A list of platform endpoint ARNs. See [Setting up an Amazon SNS platform endpoint for mobile notifications](https://docs.aws.amazon.com/sns/latest/dg/mobile-platform-endpoint.html).",
            "items": {
              "description": "The ARN of a platform endpoint associated with a platform application and a device token. See [Setting up an Amazon SNS platform endpoint for mobile notifications](https://docs.aws.amazon.com/sns/latest/dg/mobile-platform-endpoint.html).",
              "type": "string"
            },
            "type": "array"
          }
        },
        "required": [
          "target_arns"
        ],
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
      "DiscordChannelConnection": {
        "description": "Discord channel connection.",
        "properties": {
          "channel_id": {
            "description": "Discord channel ID.",
            "type": "string"
          },
          "knock_tenant_id": {
            "description": "An optional Knock tenant ID (`knock_tenant_id`) that scopes this connection. Distinct from provider-specific tenant IDs. When a workflow is triggered with this tenant, Knock prefers this connection over untagged connections.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "channel_id"
        ],
        "type": "object"
      },
      "DiscordChannelData": {
        "description": "Discord channel data.",
        "properties": {
          "connections": {
            "description": "List of Discord channel connections.",
            "items": {
              "description": "Discord channel connection, either a channel connection or an incoming webhook connection.",
              "oneOf": [
                {
                  "$ref": "#/$defs/DiscordChannelConnection"
                },
                {
                  "$ref": "#/$defs/DiscordIncomingWebhookConnection"
                }
              ],
              "type": "object"
            },
            "type": "array"
          }
        },
        "required": [
          "connections"
        ],
        "type": "object"
      },
      "DiscordIncomingWebhookConnection": {
        "description": "Discord incoming webhook connection.",
        "properties": {
          "incoming_webhook": {
            "description": "Discord incoming webhook object.",
            "properties": {
              "url": {
                "description": "Incoming webhook URL.",
                "type": "string"
              }
            },
            "required": [
              "url"
            ],
            "type": "object"
          },
          "knock_tenant_id": {
            "description": "An optional Knock tenant ID (`knock_tenant_id`) that scopes this connection. Distinct from provider-specific tenant IDs. When a workflow is triggered with this tenant, Knock prefers this connection over untagged connections.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "incoming_webhook"
        ],
        "type": "object"
      },
      "InlineChannelDataRequest": {
        "additionalProperties": {
          "description": "Channel data for a given channel type.",
          "oneOf": [
            {
              "$ref": "#/$defs/PushChannelDataTokensOnly"
            },
            {
              "$ref": "#/$defs/PushChannelDataDevicesOnly"
            },
            {
              "$ref": "#/$defs/AWSSNSPushChannelDataTargetARNsOnly"
            },
            {
              "$ref": "#/$defs/AWSSNSPushChannelDataDevicesOnly"
            },
            {
              "$ref": "#/$defs/OneSignalChannelDataPlayerIdsOnly"
            },
            {
              "$ref": "#/$defs/SlackChannelData"
            },
            {
              "$ref": "#/$defs/MsTeamsChannelData"
            },
            {
              "$ref": "#/$defs/DiscordChannelData"
            }
          ]
        },
        "description": "A request to set channel data for a type of channel inline.",
        "type": "object"
      },
      "InlineIdentifyObjectRequest": {
        "additionalProperties": true,
        "description": "A custom [Object](https://docs.knock.app/concepts/objects) entity which belongs to a collection.",
        "properties": {
          "channel_data": {
            "description": "An optional set of [channel data](https://docs.knock.app/managing-recipients/setting-channel-data) for the object. This is a list of `ChannelData` objects.",
            "oneOf": [
              {
                "$ref": "#/$defs/InlineChannelDataRequest"
              },
              {
                "type": "null"
              }
            ]
          },
          "collection": {
            "description": "The collection this object belongs to.",
            "type": "string"
          },
          "created_at": {
            "description": "Timestamp when the resource was created.",
            "format": "date-time",
            "type": [
              "string",
              "null"
            ]
          },
          "id": {
            "description": "Unique identifier for the object.",
            "type": "string"
          },
          "name": {
            "description": "An optional name for the object.",
            "type": [
              "string",
              "null"
            ]
          },
          "preferences": {
            "description": "An optional set of [preferences](https://docs.knock.app/concepts/preferences) for the object.",
            "oneOf": [
              {
                "$ref": "#/$defs/InlinePreferenceSetRequest"
              },
              {
                "type": "null"
              }
            ]
          }
        },
        "required": [
          "id",
          "collection"
        ],
        "type": "object"
      },
      "InlineIdentifyUserRequest": {
        "additionalProperties": true,
        "description": "A set of parameters to inline-identify a user with. Inline identifying the user will ensure that the user is available before the request is executed in Knock. It will perform an upsert for the user you're supplying, replacing any properties specified.",
        "properties": {
          "avatar": {
            "description": "A URL for the avatar of the user.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_data": {
            "description": "Channel-specific information that's needed to deliver a notification to an end provider.",
            "anyOf": [
              {
                "allOf": [
                  {
                    "$ref": "#/$defs/InlineChannelDataRequest"
                  }
                ]
              },
              {
                "type": "null"
              }
            ]
          },
          "created_at": {
            "description": "The creation date of the user from your system.",
            "format": "date-time",
            "type": [
              "string",
              "null"
            ]
          },
          "email": {
            "description": "The primary email address for the user.",
            "type": [
              "string",
              "null"
            ]
          },
          "id": {
            "description": "The unique identifier of the user.",
            "type": "string"
          },
          "locale": {
            "description": "The locale of the user. Used for [message localization](https://docs.knock.app/concepts/translations).",
            "type": [
              "string",
              "null"
            ]
          },
          "name": {
            "description": "Display name of the user.",
            "type": [
              "string",
              "null"
            ]
          },
          "phone_number": {
            "description": "The [E.164](https://www.twilio.com/docs/glossary/what-e164) phone number of the user (required for SMS channels).",
            "type": [
              "string",
              "null"
            ]
          },
          "preferences": {
            "description": "A set of preferences for the user.",
            "anyOf": [
              {
                "allOf": [
                  {
                    "$ref": "#/$defs/InlinePreferenceSetRequest"
                  }
                ]
              },
              {
                "type": "null"
              }
            ]
          },
          "timezone": {
            "description": "The timezone of the user. Must be a valid [tz database time zone string](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones). Used for [recurring schedules](https://docs.knock.app/concepts/schedules#scheduling-workflows-with-recurring-schedules-for-recipients).",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "id"
        ],
        "type": "object"
      },
      "InlinePreferenceSetRequest": {
        "additionalProperties": {
          "$ref": "#/$defs/PreferenceSetRequest"
        },
        "description": "Inline set preferences for a recipient, where the key is the preference set id. Preferences that are set inline will be merged into any existing preferences rather than replacing them.",
        "type": "object"
      },
      "InlineTenantRequest": {
        "description": "An request to set a tenant inline.",
        "oneOf": [
          {
            "description": "The unique identifier for the tenant.",
            "type": "string"
          },
          {
            "$ref": "#/$defs/TenantRequest"
          }
        ]
      },
      "MsTeamsChannelData": {
        "description": "Microsoft Teams channel data.",
        "properties": {
          "connections": {
            "description": "List of Microsoft Teams connections.",
            "items": {
              "oneOf": [
                {
                  "$ref": "#/$defs/MsTeamsTokenConnection"
                },
                {
                  "$ref": "#/$defs/MsTeamsIncomingWebhookConnection"
                }
              ],
              "type": "object"
            },
            "type": "array"
          },
          "ms_teams_tenant_id": {
            "description": "Microsoft Teams tenant ID.",
            "format": "uuid",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "connections"
        ],
        "type": "object"
      },
      "MsTeamsIncomingWebhookConnection": {
        "description": "Microsoft Teams incoming webhook connection.",
        "properties": {
          "incoming_webhook": {
            "description": "Microsoft Teams incoming webhook.",
            "properties": {
              "url": {
                "description": "Microsoft Teams incoming webhook URL.",
                "type": "string"
              }
            },
            "required": [
              "url"
            ],
            "type": "object"
          },
          "knock_tenant_id": {
            "description": "An optional Knock tenant ID (`knock_tenant_id`) that scopes this connection. Distinct from provider-specific tenant IDs. When a workflow is triggered with this tenant, Knock prefers this connection over untagged connections.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "incoming_webhook"
        ],
        "type": "object"
      },
      "MsTeamsTokenConnection": {
        "description": "Microsoft Teams token connection.",
        "properties": {
          "knock_tenant_id": {
            "description": "An optional Knock tenant ID (`knock_tenant_id`) that scopes this connection. Distinct from provider-specific tenant IDs. When a workflow is triggered with this tenant, Knock prefers this connection over untagged connections.",
            "type": [
              "string",
              "null"
            ]
          },
          "ms_teams_channel_id": {
            "description": "Microsoft Teams channel ID.",
            "format": "uuid",
            "type": [
              "string",
              "null"
            ]
          },
          "ms_teams_team_id": {
            "description": "Microsoft Teams team ID.",
            "format": "uuid",
            "type": [
              "string",
              "null"
            ]
          },
          "ms_teams_tenant_id": {
            "description": "Microsoft Teams tenant ID.",
            "format": "uuid",
            "type": [
              "string",
              "null"
            ]
          },
          "ms_teams_user_id": {
            "description": "Microsoft Teams user ID.",
            "format": "uuid",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "type": "object"
      },
      "OneSignalChannelDataPlayerIdsOnly": {
        "description": "OneSignal channel data.",
        "properties": {
          "player_ids": {
            "description": "A list of OneSignal player IDs.",
            "items": {
              "description": "OneSignal player ID.",
              "format": "uuid",
              "type": "string"
            },
            "type": "array"
          }
        },
        "required": [
          "player_ids"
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
      "PreferenceSetRequest": {
        "description": "A request to set a preference set for a recipient.",
        "properties": {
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
          }
        },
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
      },
      "PushChannelDataDevicesOnly": {
        "description": "Push channel data.",
        "properties": {
          "devices": {
            "description": "A list of devices. Each device contains a token, and optionally a locale and timezone.",
            "items": {
              "properties": {
                "locale": {
                  "description": "The locale of the object. Used for [message localization](https://docs.knock.app/concepts/translations).",
                  "type": [
                    "string",
                    "null"
                  ]
                },
                "timezone": {
                  "description": "The timezone of the object. Must be a valid [tz database time zone string](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones). Used for [recurring schedules](https://docs.knock.app/concepts/schedules#scheduling-workflows-with-recurring-schedules-for-recipients).",
                  "type": [
                    "string",
                    "null"
                  ]
                },
                "token": {
                  "description": "The device token to send the push notification to.",
                  "type": "string"
                }
              },
              "required": [
                "token"
              ],
              "type": "object"
            },
            "type": "array"
          }
        },
        "required": [
          "devices"
        ],
        "type": "object"
      },
      "PushChannelDataTokensOnly": {
        "description": "Push channel data.",
        "properties": {
          "tokens": {
            "description": "A list of push channel tokens.",
            "items": {
              "description": "The device token to send the push notification to.",
              "type": "string"
            },
            "type": "array"
          }
        },
        "required": [
          "tokens"
        ],
        "type": "object"
      },
      "RecipientRequest": {
        "description": "Specifies a recipient in a request. This can either be a user identifier (string), an inline user request (object), or an inline object request, which is determined by the presence of a `collection` property.",
        "oneOf": [
          {
            "description": "The ID of the user which is used as the reference for the recipient.",
            "type": "string"
          },
          {
            "$ref": "#/$defs/InlineIdentifyUserRequest"
          },
          {
            "$ref": "#/$defs/InlineIdentifyObjectRequest"
          }
        ]
      },
      "ScheduleRepeatRule": {
        "description": "The repeat rule for the schedule.",
        "properties": {
          "__typename": {
            "description": "The typename of the schema.",
            "type": "string"
          },
          "day_of_month": {
            "description": "The day of the month to repeat the schedule.",
            "type": [
              "integer",
              "null"
            ]
          },
          "days": {
            "description": "The days of the week to repeat the schedule.",
            "items": {
              "description": "An identifier for a day of the week.",
              "enum": [
                "mon",
                "tue",
                "wed",
                "thu",
                "fri",
                "sat",
                "sun"
              ],
              "type": "string"
            },
            "type": [
              "array",
              "null"
            ]
          },
          "frequency": {
            "description": "The frequency of the schedule.",
            "enum": [
              "daily",
              "weekly",
              "monthly",
              "hourly"
            ],
            "type": "string"
          },
          "hours": {
            "description": "The hour of the day to repeat the schedule.",
            "type": [
              "integer",
              "null"
            ]
          },
          "interval": {
            "default": 1,
            "description": "The interval of the schedule.",
            "type": "integer"
          },
          "minutes": {
            "description": "The minute of the hour to repeat the schedule.",
            "type": [
              "integer",
              "null"
            ]
          }
        },
        "required": [
          "frequency"
        ],
        "type": "object"
      },
      "SlackChannelData": {
        "description": "Slack channel data.",
        "properties": {
          "connections": {
            "description": "List of Slack channel connections.",
            "items": {
              "description": "A Slack connection, either an access token or an incoming webhook",
              "oneOf": [
                {
                  "$ref": "#/$defs/SlackTokenConnection"
                },
                {
                  "$ref": "#/$defs/SlackIncomingWebhookConnection"
                }
              ],
              "type": "object"
            },
            "type": "array"
          },
          "token": {
            "description": "A Slack connection token.",
            "properties": {
              "access_token": {
                "description": "A Slack access token.",
                "type": [
                  "string",
                  "null"
                ]
              }
            },
            "required": [
              "access_token"
            ],
            "type": [
              "object",
              "null"
            ]
          }
        },
        "required": [
          "connections"
        ],
        "type": "object"
      },
      "SlackIncomingWebhookConnection": {
        "description": "A Slack connection incoming webhook.",
        "properties": {
          "incoming_webhook": {
            "description": "A Slack connection incoming webhook.",
            "properties": {
              "url": {
                "description": "The URL of the incoming webhook for a Slack connection.",
                "type": "string"
              }
            },
            "required": [
              "url"
            ],
            "type": "object"
          },
          "knock_tenant_id": {
            "description": "An optional Knock tenant ID (`knock_tenant_id`) that scopes this connection. Distinct from provider-specific tenant IDs. When a workflow is triggered with this tenant, Knock prefers this connection over untagged connections.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "incoming_webhook"
        ],
        "type": "object"
      },
      "SlackTokenConnection": {
        "description": "A Slack connection token.",
        "properties": {
          "access_token": {
            "description": "A Slack access token.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_id": {
            "description": "A Slack channel ID from the Slack provider.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_name": {
            "description": "Slack channel name.",
            "type": [
              "string",
              "null"
            ]
          },
          "knock_tenant_id": {
            "description": "An optional Knock tenant ID (`knock_tenant_id`) that scopes this connection. Distinct from provider-specific tenant IDs. When a workflow is triggered with this tenant, Knock prefers this connection over untagged connections.",
            "type": [
              "string",
              "null"
            ]
          },
          "user_id": {
            "description": "A Slack user ID from the Slack provider.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "type": "object"
      },
      "TenantRequest": {
        "additionalProperties": true,
        "description": "A tenant to be set in the system. You can supply any additional properties on the tenant object.",
        "properties": {
          "channel_data": {
            "description": "The channel data for the tenant.",
            "oneOf": [
              {
                "type": "null"
              },
              {
                "$ref": "#/$defs/InlineChannelDataRequest"
              }
            ]
          },
          "id": {
            "description": "The unique identifier for the tenant.",
            "type": "string"
          },
          "name": {
            "description": "An optional name for the tenant.",
            "type": [
              "string",
              "null"
            ]
          },
          "preferences": {
            "description": "The preferences for the tenant.",
            "oneOf": [
              {
                "type": "null"
              },
              {
                "$ref": "#/$defs/InlinePreferenceSetRequest"
              }
            ]
          },
          "settings": {
            "description": "The settings for the tenant. Includes branding and preference set.",
            "properties": {
              "branding": {
                "description": "The branding for the tenant.",
                "properties": {
                  "dark_icon_url": {
                    "description": "The icon URL for the tenant in dark mode. Falls back to `icon_url` if unset.",
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "dark_logo_url": {
                    "description": "The logo URL for the tenant in dark mode. Falls back to `logo_url` if unset.",
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "dark_primary_color": {
                    "description": "The primary color for the tenant in dark mode, provided as a hex value. Defaults to `#FFFFFF`.",
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "dark_primary_color_contrast": {
                    "description": "The primary color contrast for the tenant in dark mode, provided as a hex value. Defaults to `#000000`.",
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "icon_url": {
                    "description": "The icon URL for the tenant. Must point to a valid image with an image MIME type.",
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "logo_url": {
                    "description": "The logo URL for the tenant. Must point to a valid image with an image MIME type.",
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "primary_color": {
                    "description": "The primary color for the tenant, provided as a hex value.",
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "primary_color_contrast": {
                    "description": "The primary color contrast for the tenant, provided as a hex value.",
                    "type": [
                      "string",
                      "null"
                    ]
                  }
                },
                "type": "object"
              },
              "preference_set": {
                "description": "The preference set for the tenant. Used to override the default preference set.",
                "oneOf": [
                  {
                    "type": "null"
                  },
                  {
                    "$ref": "#/$defs/PreferenceSetRequest"
                  }
                ]
              }
            },
            "type": "object"
          }
        },
        "required": [
          "id"
        ],
        "type": "object"
      }
    }
  },
  "request": {
    "api": "api",
    "operationId": "createSchedules",
    "method": "POST",
    "path": "/v1/schedules",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "actor",
          "data",
          "ending_at",
          "recipients",
          "repeats",
          "scheduled_at",
          "tenant",
          "workflow"
        ]
      }
    }
  }
};

export default tool;
