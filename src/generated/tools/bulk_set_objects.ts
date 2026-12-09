// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "bulk_set_objects",
  "title": "Bulk set objects",
  "description": "Bulk sets up to 1,000 objects at a time in the specified collection.",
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
      "objects"
    ],
    "properties": {
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "objects": {
        "description": "A list of objects. Full schema: call get_tool_schema with {\"tool\": \"bulk_set_objects\", \"field\": \"objects\"} before building this value.",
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
    "objects"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "objects": {
        "description": "A list of objects.",
        "items": {
          "$ref": "#/$defs/BulkSetObjectRequest"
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
      "objects"
    ]
  },
  "definitions": [
    "AWSSNSPushChannelDataDevicesOnly",
    "AWSSNSPushChannelDataTargetARNsOnly",
    "BulkSetObjectRequest",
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
    "SlackChannelData",
    "SlackIncomingWebhookConnection",
    "SlackTokenConnection"
  ],
  "request": {
    "api": "api",
    "operationId": "bulkSetObjects",
    "method": "POST",
    "path": "/v1/objects/{collection}/bulk/set",
    "args": {
      "path": [
        "collection"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "objects"
        ]
      }
    }
  }
};

export default tool;
