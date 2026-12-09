// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "set_object_channel_data",
  "title": "Set channel data",
  "description": "Sets the channel data for the specified object and channel. If no object exists in the current environment for the given `collection` and `object_id`, Knock will create the object as part of this request.",
  "toolset": "channel_data",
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
      "channel_id",
      "data"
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
      "channel_id": {
        "format": "uuid",
        "type": "string",
        "description": "The unique identifier for the channel."
      },
      "data": {
        "description": "Channel data for a given channel type. Full schema: call get_tool_schema with {\"tool\": \"set_object_channel_data\", \"field\": \"data\"} before building this value.",
        "type": "object"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    }
  },
  "summarizedFields": [
    "data"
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
      "channel_id": {
        "format": "uuid",
        "type": "string",
        "description": "The unique identifier for the channel."
      },
      "data": {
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
        ],
        "type": "object"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "object_id",
      "collection",
      "channel_id",
      "data"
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
      }
    }
  },
  "request": {
    "api": "api",
    "operationId": "setObjectChannelData",
    "method": "PUT",
    "path": "/v1/objects/{collection}/{object_id}/channel_data/{channel_id}",
    "args": {
      "path": [
        "object_id",
        "collection",
        "channel_id"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "data"
        ]
      }
    }
  }
};

export default tool;
