// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "bulk_set_tenants",
  "title": "Bulk set tenants",
  "description": "Set or update up to 1,000 tenants in a single operation.",
  "toolset": "tenants",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "tenants"
    ],
    "properties": {
      "tenants": {
        "description": "The tenants to be upserted. Full schema: call get_tool_schema with {\"tool\": \"bulk_set_tenants\", \"field\": \"tenants\"} before building this value.",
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
    "tenants"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "tenants": {
        "description": "The tenants to be upserted.",
        "items": {
          "$ref": "#/$defs/InlineTenantRequest"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "tenants"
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
    "InlineTenantRequest",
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
    "SlackTokenConnection",
    "TenantRequest"
  ],
  "request": {
    "api": "api",
    "operationId": "bulkSetTenants",
    "method": "POST",
    "path": "/v1/tenants/bulk/set",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "tenants"
        ]
      }
    }
  }
};

export default tool;
