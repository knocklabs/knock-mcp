// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "set_user_channel_data",
  "title": "Set channel data",
  "description": "Updates or creates channel data for a specific user and channel ID. If no user exists in the current environment for the given `user_id`, Knock will create the user entry as part of this request.",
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
      "user_id",
      "channel_id",
      "data"
    ],
    "properties": {
      "user_id": {
        "type": "string",
        "description": "The unique identifier of the user."
      },
      "channel_id": {
        "format": "uuid",
        "type": "string",
        "description": "The unique identifier for the channel."
      },
      "data": {
        "description": "Channel data for a given channel type. Full schema: call get_tool_schema with {\"tool\": \"set_user_channel_data\", \"field\": \"data\"} before building this value.",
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
      "user_id": {
        "type": "string",
        "description": "The unique identifier of the user."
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
      "user_id",
      "channel_id",
      "data"
    ]
  },
  "definitions": [
    "AWSSNSPushChannelDataDevicesOnly",
    "AWSSNSPushChannelDataTargetARNsOnly",
    "DiscordChannelConnection",
    "DiscordChannelData",
    "DiscordIncomingWebhookConnection",
    "MsTeamsChannelData",
    "MsTeamsIncomingWebhookConnection",
    "MsTeamsTokenConnection",
    "OneSignalChannelDataPlayerIdsOnly",
    "PushChannelDataDevicesOnly",
    "PushChannelDataTokensOnly",
    "SlackChannelData",
    "SlackIncomingWebhookConnection",
    "SlackTokenConnection"
  ],
  "request": {
    "api": "api",
    "operationId": "setUserChannelData",
    "method": "PUT",
    "path": "/v1/users/{user_id}/channel_data/{channel_id}",
    "args": {
      "path": [
        "user_id",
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
