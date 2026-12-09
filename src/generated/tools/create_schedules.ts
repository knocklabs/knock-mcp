// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "create_schedules",
  "title": "Create schedules",
  "description": "Creates one or more schedules for a workflow with the specified recipients, timing, and data. Schedules can be one-time or recurring. This endpoint also handles [inline identifications](https://docs.knock.app/managing-recipients/identifying-recipients#inline-identifying-recipients) for the `actor`, `recipient`, and `tenant` fields.",
  "toolset": "schedules",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "workflow",
      "recipients"
    ],
    "properties": {
      "actor": {
        "description": "A map of properties describing a user or an object to identify in Knock and mark as who or what performed the action. Full schema: call get_tool_schema with {\"tool\": \"create_schedules\", \"field\": \"actor\"} before building this value.",
        "type": "object"
      },
      "data": {
        "additionalProperties": true,
        "description": "An optional map of data to pass into the workflow execution. There is a 10MB limit on the size of the full `data` payload. Any individual string value greater than 1024 bytes in length will be [truncated](https://docs.knock.app/developer-tools/api-logs#log-truncation) in your logs.",
        "type": [
          "object",
          "null"
        ]
      },
      "ending_at": {
        "description": "The ending date and time for the schedule.",
        "format": "date-time",
        "type": [
          "string",
          "null"
        ]
      },
      "recipients": {
        "description": "The recipients to set the schedule for. Limited to 100 recipients per request. Full schema: call get_tool_schema with {\"tool\": \"create_schedules\", \"field\": \"recipients\"} before building this value.",
        "type": "array",
        "items": {
          "type": [
            "string",
            "object"
          ]
        }
      },
      "repeats": {
        "description": "The repeat rule for the schedule. Full schema: call get_tool_schema with {\"tool\": \"create_schedules\", \"field\": \"repeats\"} before building this value.",
        "type": "array",
        "items": {
          "type": "object"
        }
      },
      "scheduled_at": {
        "description": "The starting date and time for the schedule.",
        "format": "date-time",
        "type": [
          "string",
          "null"
        ]
      },
      "tenant": {
        "description": "The tenant to trigger the workflow for. Triggering with a tenant will use any tenant-level overrides associated with the tenant object, and all messages produced from workflow runs will be tagged with the tenant. Full schema: call get_tool_schema with {\"tool\": \"create_schedules\", \"field\": \"tenant\"} before building this value.",
        "type": [
          "string",
          "object",
          "null"
        ]
      },
      "workflow": {
        "description": "The key of the workflow.",
        "type": "string"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    }
  },
  "summarizedFields": [
    "actor",
    "recipients",
    "repeats",
    "tenant"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "actor": {
        "description": "A map of properties describing a user or an object to identify in Knock and mark as who or what performed the action.",
        "oneOf": [
          {
            "$ref": "#/$defs/RecipientRequest"
          },
          {
            "type": "null"
          }
        ],
        "type": "object"
      },
      "data": {
        "additionalProperties": true,
        "description": "An optional map of data to pass into the workflow execution. There is a 10MB limit on the size of the full `data` payload. Any individual string value greater than 1024 bytes in length will be [truncated](https://docs.knock.app/developer-tools/api-logs#log-truncation) in your logs.",
        "type": [
          "object",
          "null"
        ]
      },
      "ending_at": {
        "description": "The ending date and time for the schedule.",
        "format": "date-time",
        "type": [
          "string",
          "null"
        ]
      },
      "recipients": {
        "description": "The recipients to set the schedule for. Limited to 100 recipients per request.",
        "items": {
          "$ref": "#/$defs/RecipientRequest"
        },
        "type": "array"
      },
      "repeats": {
        "description": "The repeat rule for the schedule.",
        "items": {
          "$ref": "#/$defs/ScheduleRepeatRule"
        },
        "type": "array"
      },
      "scheduled_at": {
        "description": "The starting date and time for the schedule.",
        "format": "date-time",
        "type": [
          "string",
          "null"
        ]
      },
      "tenant": {
        "anyOf": [
          {
            "$ref": "#/$defs/InlineTenantRequest"
          },
          {
            "type": "null"
          }
        ],
        "description": "The tenant to trigger the workflow for. Triggering with a tenant will use any tenant-level overrides associated with the tenant object, and all messages produced from workflow runs will be tagged with the tenant."
      },
      "workflow": {
        "description": "The key of the workflow.",
        "type": "string"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "workflow",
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
    "RecipientRequest",
    "ScheduleRepeatRule",
    "SlackChannelData",
    "SlackIncomingWebhookConnection",
    "SlackTokenConnection",
    "TenantRequest"
  ],
  "request": {
    "api": "api",
    "operationId": "createSchedules",
    "method": "POST",
    "path": "/v1/schedules",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "actor",
          "data",
          "ending_at",
          "recipients",
          "repeats",
          "scheduled_at",
          "tenant",
          "workflow"
        ]
      }
    }
  }
};

export default tool;
