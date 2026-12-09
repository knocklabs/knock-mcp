// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "bulk_set_user_preferences",
  "title": "Bulk set preferences",
  "description": "Bulk sets the preferences for up to 1,000 users at a time. The preference set `:id` can be either `default` or a `tenant.id`. Learn more about [per-tenant preferences](https://docs.knock.app/preferences/tenant-preferences). Note that this is a destructive operation and will replace any existing users' preferences with the preferences sent.",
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
      "preferences",
      "user_ids"
    ],
    "properties": {
      "preferences": {
        "type": "object",
        "description": "A preference set to apply in a bulk operation. Always replaces existing preferences for the specified set.",
        "properties": {
          "categories": {
            "description": "An object where the key is the category and the values are the preference settings for that category. Full schema: call get_tool_schema with {\"tool\": \"bulk_set_user_preferences\", \"field\": \"preferences.categories\"} before building this value.",
            "type": [
              "object",
              "null"
            ]
          },
          "channel_types": {
            "description": "An object where the key is the channel type and the values are the preference settings for that channel type. Full schema: call get_tool_schema with {\"tool\": \"bulk_set_user_preferences\", \"field\": \"preferences.channel_types\"} before building this value.",
            "type": [
              "object",
              "null"
            ]
          },
          "channels": {
            "description": "An object where the key is the channel ID and the values are the preference settings for that channel ID. Full schema: call get_tool_schema with {\"tool\": \"bulk_set_user_preferences\", \"field\": \"preferences.channels\"} before building this value.",
            "type": [
              "object",
              "null"
            ]
          },
          "commercial_subscribed": {
            "description": "Whether the recipient is subscribed to commercial communications. When false, the recipient will not receive commercial workflow notifications. Can also be set to a settings object with conditions that are evaluated at notification send time. Full schema: call get_tool_schema with {\"tool\": \"bulk_set_user_preferences\", \"field\": \"preferences.commercial_subscribed\"} before building this value.",
            "type": [
              "boolean",
              "object",
              "null"
            ]
          },
          "id": {
            "description": "Identifier for the preference set to update. Can be `default` or a tenant ID.",
            "type": "string"
          },
          "workflows": {
            "description": "An object where the key is the workflow key and the values are the preference settings for that workflow. Full schema: call get_tool_schema with {\"tool\": \"bulk_set_user_preferences\", \"field\": \"preferences.workflows\"} before building this value.",
            "type": [
              "object",
              "null"
            ]
          }
        }
      },
      "user_ids": {
        "description": "A list of user IDs.",
        "items": {
          "description": "The unique identifier of the user.",
          "type": "string"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    }
  },
  "summarizedFields": [
    "preferences.categories",
    "preferences.channel_types",
    "preferences.channels",
    "preferences.commercial_subscribed",
    "preferences.workflows"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "preferences": {
        "$ref": "#/$defs/BulkPreferenceSetRequest"
      },
      "user_ids": {
        "description": "A list of user IDs.",
        "items": {
          "description": "The unique identifier of the user.",
          "type": "string"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "preferences",
      "user_ids"
    ]
  },
  "definitions": [
    "BulkPreferenceSetRequest",
    "Condition",
    "PreferenceSetChannelSetting",
    "PreferenceSetChannelTypeSetting",
    "PreferenceSetChannelTypes",
    "PreferenceSetChannels",
    "PreferenceSetCommercialSubscribedSetting",
    "PreferenceSetWorkflowCategorySetting"
  ],
  "request": {
    "api": "api",
    "operationId": "bulkSetUserPreferences",
    "method": "POST",
    "path": "/v1/users/bulk/preferences",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "preferences",
          "user_ids"
        ]
      }
    }
  }
};

export default tool;
