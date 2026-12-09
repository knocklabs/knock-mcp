// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "identify_user",
  "title": "Identify user",
  "description": "Create or update a user with the provided identification data. When you identify an existing user, the system merges the properties you specify with what is currently set on the user, updating only the fields included in your requests.",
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
      "user_id",
      "body"
    ],
    "properties": {
      "user_id": {
        "type": "string",
        "description": "The unique identifier of the user."
      },
      "body": {
        "type": "object",
        "description": "A set of parameters to identify a user with. Does not include the user ID, as that's specified elsewhere in the request. You can supply any additional properties you'd like to upsert for the user.",
        "additionalProperties": true,
        "properties": {
          "avatar": {
            "description": "A URL for the avatar of the user.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_data": {
            "description": "Channel-specific information that's needed to deliver a notification to an end provider. Full schema: call get_tool_schema with {\"tool\": \"identify_user\", \"field\": \"body.channel_data\"} before building this value."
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
            "description": "A set of preferences for the user. Full schema: call get_tool_schema with {\"tool\": \"identify_user\", \"field\": \"body.preferences\"} before building this value."
          },
          "timezone": {
            "description": "The timezone of the user. Must be a valid [tz database time zone string](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones). Used for [recurring schedules](https://docs.knock.app/concepts/schedules#scheduling-workflows-with-recurring-schedules-for-recipients).",
            "type": [
              "string",
              "null"
            ]
          }
        }
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    }
  },
  "summarizedFields": [
    "body.channel_data",
    "body.preferences"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "user_id": {
        "type": "string",
        "description": "The unique identifier of the user."
      },
      "body": {
        "$ref": "#/$defs/IdentifyUserRequest"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "user_id",
      "body"
    ]
  },
  "definitions": [
    "AWSSNSPushChannelDataDevicesOnly",
    "AWSSNSPushChannelDataTargetARNsOnly",
    "Condition",
    "DiscordChannelConnection",
    "DiscordChannelData",
    "DiscordIncomingWebhookConnection",
    "IdentifyUserRequest",
    "InlineChannelDataRequest",
    "InlinePreferenceSetRequest",
    "MsTeamsChannelData",
    "MsTeamsIncomingWebhookConnection",
    "MsTeamsTokenConnection",
    "OneSignalChannelDataPlayerIdsOnly",
    "PreferenceSetChannelSetting",
    "PreferenceSetChannelTypeSetting",
    "PreferenceSetChannelTypes",
    "PreferenceSetChannels",
    "PreferenceSetCommercialSubscribedSetting",
    "PreferenceSetRequest",
    "PreferenceSetWorkflowCategorySetting",
    "PushChannelDataDevicesOnly",
    "PushChannelDataTokensOnly",
    "SlackChannelData",
    "SlackIncomingWebhookConnection",
    "SlackTokenConnection"
  ],
  "request": {
    "api": "api",
    "operationId": "identifyUser",
    "method": "PUT",
    "path": "/v1/users/{user_id}",
    "args": {
      "path": [
        "user_id"
      ],
      "query": [],
      "body": {
        "mode": "nested"
      }
    }
  }
};

export default tool;
