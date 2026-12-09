// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "bulk_add_subscriptions",
  "title": "Bulk add subscriptions",
  "description": "Add subscriptions for all objects in a single collection. If a subscription for an object in the collection already exists, it will be updated. This endpoint also handles [inline identifications](https://docs.knock.app/managing-recipients/identifying-recipients#inline-identifying-recipients) for the `recipient` field.",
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
      "collection",
      "subscriptions"
    ],
    "properties": {
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "subscriptions": {
        "description": "A nested list of subscriptions. Full schema: call get_tool_schema with {\"tool\": \"bulk_add_subscriptions\", \"field\": \"subscriptions\"} before building this value.",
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
    "subscriptions"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "subscriptions": {
        "description": "A nested list of subscriptions.",
        "items": {
          "description": "A list of subscriptions. 1 subscribed-to id, and N subscriber recipients.",
          "properties": {
            "id": {
              "description": "Unique identifier for the object.",
              "type": "string"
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
            }
          },
          "required": [
            "id",
            "recipients"
          ],
          "type": "object"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "collection",
      "subscriptions"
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
    "operationId": "bulkAddSubscriptions",
    "method": "POST",
    "path": "/v1/objects/{collection}/bulk/subscriptions/add",
    "args": {
      "path": [
        "collection"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "subscriptions"
        ]
      }
    }
  }
};

export default tool;
