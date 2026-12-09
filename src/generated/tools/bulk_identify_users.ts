// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "bulk_identify_users",
  "title": "Bulk identify users",
  "description": "Identifies multiple users in a single operation. Allows creating or updating up to 1,000 users in a single batch with various properties, preferences, and channel data.",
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
      "users"
    ],
    "properties": {
      "users": {
        "description": "A list of users. Full schema: call get_tool_schema with {\"tool\": \"bulk_identify_users\", \"field\": \"users\"} before building this value.",
        "type": "array",
        "items": {
          "type": "object"
        }
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    }
  },
  "summarizedFields": [
    "users"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "users": {
        "description": "A list of users.",
        "items": {
          "$ref": "#/$defs/InlineIdentifyUserRequest"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "users"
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
    "InlineIdentifyUserRequest",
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
    "operationId": "bulkIdentifyUsers",
    "method": "POST",
    "path": "/v1/users/bulk/identify",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "users"
        ]
      }
    }
  }
};

export default tool;
