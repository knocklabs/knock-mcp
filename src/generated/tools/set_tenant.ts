// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "set_tenant",
  "title": "Set a tenant",
  "description": "Sets a tenant within an environment, performing an upsert operation. Any existing properties will be merged with the incoming properties.",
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
      "id",
      "body"
    ],
    "properties": {
      "id": {
        "type": "string",
        "description": "The unique identifier for the tenant."
      },
      "resolve_full_preference_settings": {
        "type": "boolean",
        "description": "When true, merges environment-level default preferences into the tenant's `settings.preference_set` field before returning the response. Defaults to false."
      },
      "body": {
        "type": "object",
        "description": "A tenant to be set in the system. You can supply any additional properties on the tenant object.",
        "additionalProperties": true,
        "properties": {
          "channel_data": {
            "description": "The channel data for the tenant. Full schema: call get_tool_schema with {\"tool\": \"set_tenant\", \"field\": \"body.channel_data\"} before building this value.",
            "type": [
              "null",
              "object"
            ]
          },
          "name": {
            "description": "An optional name for the tenant.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "The settings for the tenant. Includes branding and preference set. Full schema: call get_tool_schema with {\"tool\": \"set_tenant\", \"field\": \"body.settings\"} before building this value.",
            "type": "object"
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
    "body.settings"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "id": {
        "type": "string",
        "description": "The unique identifier for the tenant."
      },
      "resolve_full_preference_settings": {
        "type": "boolean",
        "description": "When true, merges environment-level default preferences into the tenant's `settings.preference_set` field before returning the response. Defaults to false."
      },
      "body": {
        "$ref": "#/$defs/SetTenantRequest"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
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
    "SetTenantRequest",
    "SlackChannelData",
    "SlackIncomingWebhookConnection",
    "SlackTokenConnection"
  ],
  "request": {
    "api": "api",
    "operationId": "setTenant",
    "method": "PUT",
    "path": "/v1/tenants/{id}",
    "args": {
      "path": [
        "id"
      ],
      "query": [
        "resolve_full_preference_settings"
      ],
      "body": {
        "mode": "nested"
      }
    }
  }
};

export default tool;
