// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "bulk_create_schedules",
  "title": "Create schedules in bulk",
  "description": "Bulk creates up to 1,000 schedules at a time. This endpoint also handles [inline identifications](https://docs.knock.app/managing-recipients/identifying-recipients#inline-identifying-recipients) for the `actor`, `recipient`, and `tenant` fields.",
  "toolset": "objects",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "schedules"
    ],
    "properties": {
      "schedules": {
        "description": "A list of schedules. Full schema: call get_tool_schema with {\"tool\": \"bulk_create_schedules\", \"field\": \"schedules\"} before building this value.",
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
    "schedules"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "schedules": {
        "description": "A list of schedules.",
        "items": {
          "description": "A schedule represents a recurring workflow execution.",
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
            "recipient": {
              "$ref": "#/$defs/RecipientRequest"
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
            }
          },
          "required": [
            "workflow"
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
      "schedules"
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
    "operationId": "bulkCreateSchedules",
    "method": "POST",
    "path": "/v1/schedules/bulk/create",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "schedules"
        ]
      }
    }
  }
};

export default tool;
