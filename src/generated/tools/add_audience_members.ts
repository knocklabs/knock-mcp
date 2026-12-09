// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "add_audience_members",
  "title": "Add members",
  "description": "Adds one or more members to the specified audience.",
  "toolset": "audiences",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "key",
      "members"
    ],
    "properties": {
      "key": {
        "type": "string",
        "description": "The key of the audience."
      },
      "create_audience": {
        "type": "boolean",
        "description": "Create the audience if it does not exist."
      },
      "members": {
        "description": "A list of audience members to add. You can add up to 1,000 members per request. Full schema: call get_tool_schema with {\"tool\": \"add_audience_members\", \"field\": \"members\"} before building this value.",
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
    "members"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "key": {
        "type": "string",
        "description": "The key of the audience."
      },
      "create_audience": {
        "type": "boolean",
        "description": "Create the audience if it does not exist."
      },
      "members": {
        "description": "A list of audience members to add. You can add up to 1,000 members per request.",
        "items": {
          "$ref": "#/$defs/AudienceMemberRequest"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "key",
      "members"
    ]
  },
  "definitions": [
    "AWSSNSPushChannelDataDevicesOnly",
    "AWSSNSPushChannelDataTargetARNsOnly",
    "AudienceMemberRequest",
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
    "operationId": "addAudienceMembers",
    "method": "POST",
    "path": "/v1/audiences/{key}/members",
    "args": {
      "path": [
        "key"
      ],
      "query": [
        "create_audience"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "members"
        ]
      }
    }
  }
};

export default tool;
