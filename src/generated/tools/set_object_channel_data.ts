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
