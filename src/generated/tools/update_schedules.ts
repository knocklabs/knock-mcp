// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "update_schedules",
  "title": "Update schedules",
  "description": "Updates one or more existing schedules with new timing, data, or other properties. All specified schedule IDs will be updated with the same values. This endpoint also handles [inline identifications](https://docs.knock.app/managing-recipients/identifying-recipients#inline-identifying-recipients) for the `actor`, `recipient`, and `tenant` fields.",
  "toolset": "schedules",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "schedule_ids"
    ],
    "properties": {
      "actor": {
        "description": "A map of properties describing a user or an object to identify in Knock and mark as who or what performed the action.",
        "oneOf": [
          {
            "$ref": "#/$defs/RecipientReference"
          },
          {
            "type": "null"
          }
        ]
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
      "repeats": {
        "description": "The repeat rule for the schedule. Full schema: call get_tool_schema with {\"tool\": \"update_schedules\", \"field\": \"repeats\"} before building this value.",
        "type": "array",
        "items": {
          "type": "object"
        }
      },
      "schedule_ids": {
        "description": "A list of schedule IDs.",
        "items": {
          "description": "Unique identifier for the schedule.",
          "format": "uuid",
          "type": "string"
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
        "description": "The tenant to trigger the workflow for. Triggering with a tenant will use any tenant-level overrides associated with the tenant object, and all messages produced from workflow runs will be tagged with the tenant. Full schema: call get_tool_schema with {\"tool\": \"update_schedules\", \"field\": \"tenant\"} before building this value.",
        "type": [
          "string",
          "object",
          "null"
        ]
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "$defs": {
      "RecipientReference": {
        "description": "A reference to a recipient, either a user identifier (string) or an object reference (ID, collection).",
        "oneOf": [
          {
            "description": "The ID of the user which is used as the reference for the recipient.",
            "type": "string"
          },
          {
            "description": "A reference to a recipient object.",
            "properties": {
              "collection": {
                "description": "The collection the recipient object belongs to.",
                "type": "string"
              },
              "id": {
                "description": "An identifier for the recipient object.",
                "type": "string"
              }
            },
            "type": "object"
          }
        ]
      }
    }
  },
  "summarizedFields": [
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
            "$ref": "#/$defs/RecipientReference"
          },
          {
            "type": "null"
          }
        ]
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
      "repeats": {
        "description": "The repeat rule for the schedule.",
        "items": {
          "$ref": "#/$defs/ScheduleRepeatRule"
        },
        "type": "array"
      },
      "schedule_ids": {
        "description": "A list of schedule IDs.",
        "items": {
          "description": "Unique identifier for the schedule.",
          "format": "uuid",
          "type": "string"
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
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "schedule_ids"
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
    "RecipientReference",
    "ScheduleRepeatRule",
    "SlackChannelData",
    "SlackIncomingWebhookConnection",
    "SlackTokenConnection",
    "TenantRequest"
  ],
  "request": {
    "api": "api",
    "operationId": "updateSchedules",
    "method": "PUT",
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
          "repeats",
          "schedule_ids",
          "scheduled_at",
          "tenant"
        ]
      }
    }
  }
};

export default tool;
