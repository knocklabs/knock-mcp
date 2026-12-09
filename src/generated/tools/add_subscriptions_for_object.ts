// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "add_subscriptions_for_object",
  "title": "Add subscriptions",
  "description": "Add subscriptions for an object. If a subscription already exists, it will be updated. This endpoint also handles [inline identifications](https://docs.knock.app/managing-recipients/identifying-recipients#inline-identifying-recipients) for the `recipient`.",
  "toolset": "objects",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "object_id",
      "collection",
      "recipients"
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
      "properties": {
        "additionalProperties": true,
        "description": "The custom properties associated with the subscription relationship.",
        "type": [
          "object",
          "null"
        ]
      },
      "recipients": {
        "description": "The recipients of the subscription. You can subscribe up to 100 recipients to an object at a time. Full schema: call get_tool_schema with {\"tool\": \"add_subscriptions_for_object\", \"field\": \"recipients\"} before building this value.",
        "type": "array",
        "items": {
          "type": [
            "string",
            "object"
          ]
        }
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    }
  },
  "summarizedFields": [
    "recipients"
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
      "properties": {
        "additionalProperties": true,
        "description": "The custom properties associated with the subscription relationship.",
        "type": [
          "object",
          "null"
        ]
      },
      "recipients": {
        "description": "The recipients of the subscription. You can subscribe up to 100 recipients to an object at a time.",
        "items": {
          "$ref": "#/$defs/RecipientRequest"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "object_id",
      "collection",
      "recipients"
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
    "InlineIdentifyObjectRequest",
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
    "RecipientRequest",
    "SlackChannelData",
    "SlackIncomingWebhookConnection",
    "SlackTokenConnection"
  ],
  "request": {
    "api": "api",
    "operationId": "addSubscriptionsForObject",
    "method": "POST",
    "path": "/v1/objects/{collection}/{object_id}/subscriptions",
    "args": {
      "path": [
        "object_id",
        "collection"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "properties",
          "recipients"
        ]
      }
    }
  }
};

export default tool;
