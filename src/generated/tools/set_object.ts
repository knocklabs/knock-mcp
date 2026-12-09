// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "set_object",
  "title": "Set an object",
  "description": "Creates a new object or updates an existing one in the specified collection. This operation is used to identify objects with their properties, as well as optional preferences and channel data.",
  "toolset": "objects",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "collection",
      "id",
      "body"
    ],
    "properties": {
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "id": {
        "type": "string",
        "description": "Unique identifier for the object."
      },
      "body": {
        "type": "object",
        "description": "A set of parameters to set an object with. Does not include the object id or collection.",
        "additionalProperties": true,
        "properties": {
          "channel_data": {
            "description": "A request to set channel data for a type of channel inline. Full schema: call get_tool_schema with {\"tool\": \"set_object\", \"field\": \"body.channel_data\"} before building this value.",
            "type": "object"
          },
          "locale": {
            "description": "The locale of the object. Used for [message localization](https://docs.knock.app/concepts/translations).",
            "type": [
              "string",
              "null"
            ]
          },
          "name": {
            "description": "An optional name for the object.",
            "type": [
              "string",
              "null"
            ]
          },
          "preferences": {
            "description": "Inline set preferences for a recipient, where the key is the preference set id. Preferences that are set inline will be merged into any existing preferences rather than replacing them. Full schema: call get_tool_schema with {\"tool\": \"set_object\", \"field\": \"body.preferences\"} before building this value.",
            "type": "object"
          },
          "timezone": {
            "description": "The timezone of the object. Must be a valid [tz database time zone string](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones). Used for [recurring schedules](https://docs.knock.app/concepts/schedules#scheduling-workflows-with-recurring-schedules-for-recipients).",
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
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "id": {
        "type": "string",
        "description": "Unique identifier for the object."
      },
      "body": {
        "$ref": "#/$defs/SetObjectRequest"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "collection",
      "id",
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
    "SetObjectRequest",
    "SlackChannelData",
    "SlackIncomingWebhookConnection",
    "SlackTokenConnection"
  ],
  "request": {
    "api": "api",
    "operationId": "setObject",
    "method": "PUT",
    "path": "/v1/objects/{collection}/{id}",
    "args": {
      "path": [
        "collection",
        "id"
      ],
      "query": [],
      "body": {
        "mode": "nested"
      }
    }
  }
};

export default tool;
