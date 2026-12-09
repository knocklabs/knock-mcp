// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "trigger_workflow",
  "title": "Trigger workflow",
  "description": "Trigger a workflow for one or more recipients. This sends real notifications in the environment it runs in. To test a workflow from the dashboard's test runner instead, use run_test_workflow.",
  "toolset": "workflow_runs",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "key",
      "recipients"
    ],
    "properties": {
      "key": {
        "type": "string",
        "description": "Key of the workflow to trigger."
      },
      "actor": {
        "description": "A map of properties describing a user or an object to identify in Knock and mark as who or what performed the action. Full schema: call get_tool_schema with {\"tool\": \"trigger_workflow\", \"field\": \"actor\"} before building this value.",
        "type": [
          "string",
          "object",
          "null"
        ]
      },
      "cancellation_key": {
        "description": "A key that is used to reference a specific workflow trigger request when issuing a [workflow cancellation](https://docs.knock.app/send-notifications/canceling-workflows) request. Must be provided while triggering a workflow in order to enable subsequent cancellation. Should be unique across trigger requests to avoid unintentional cancellations.",
        "type": [
          "string",
          "null"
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
      "recipients": {
        "description": "The recipients to trigger the workflow for. Can inline identify users, objects, or use a list of user IDs. Limited to 1,000 recipients. Full schema: call get_tool_schema with {\"tool\": \"trigger_workflow\", \"field\": \"recipients\"} before building this value.",
        "type": "array",
        "items": {
          "type": [
            "string",
            "object"
          ]
        }
      },
      "settings": {
        "description": "Optional settings that control how this workflow trigger is executed.",
        "properties": {
          "sandbox_mode": {
            "description": "When set to true, overrides the sandbox mode for all channels in this workflow run, messages are not delivered to the underlying providers. If false or not set, the workflow delivers messages normally.",
            "type": [
              "boolean",
              "null"
            ]
          },
          "skip_delay": {
            "description": "When set to true, skips all delay steps in the workflow for this trigger request. If false or not set, delay steps execute normally.",
            "type": [
              "boolean",
              "null"
            ]
          }
        },
        "type": [
          "object",
          "null"
        ]
      },
      "tenant": {
        "description": "The tenant to trigger the workflow for. Triggering with a tenant will use any tenant-level overrides associated with the tenant object, and all messages produced from workflow runs will be tagged with the tenant. Full schema: call get_tool_schema with {\"tool\": \"trigger_workflow\", \"field\": \"tenant\"} before building this value.",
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
    }
  },
  "summarizedFields": [
    "actor",
    "recipients",
    "tenant"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "key": {
        "type": "string",
        "description": "Key of the workflow to trigger."
      },
      "actor": {
        "anyOf": [
          {
            "$ref": "#/$defs/RecipientRequest"
          },
          {
            "type": "null"
          }
        ],
        "description": "A map of properties describing a user or an object to identify in Knock and mark as who or what performed the action."
      },
      "cancellation_key": {
        "description": "A key that is used to reference a specific workflow trigger request when issuing a [workflow cancellation](https://docs.knock.app/send-notifications/canceling-workflows) request. Must be provided while triggering a workflow in order to enable subsequent cancellation. Should be unique across trigger requests to avoid unintentional cancellations.",
        "type": [
          "string",
          "null"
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
      "recipients": {
        "description": "The recipients to trigger the workflow for. Can inline identify users, objects, or use a list of user IDs. Limited to 1,000 recipients.",
        "items": {
          "$ref": "#/$defs/RecipientRequest"
        },
        "type": "array"
      },
      "settings": {
        "description": "Optional settings that control how this workflow trigger is executed.",
        "properties": {
          "sandbox_mode": {
            "description": "When set to true, overrides the sandbox mode for all channels in this workflow run, messages are not delivered to the underlying providers. If false or not set, the workflow delivers messages normally.",
            "type": [
              "boolean",
              "null"
            ]
          },
          "skip_delay": {
            "description": "When set to true, skips all delay steps in the workflow for this trigger request. If false or not set, delay steps execute normally.",
            "type": [
              "boolean",
              "null"
            ]
          }
        },
        "type": [
          "object",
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
      "key",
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
    "SlackChannelData",
    "SlackIncomingWebhookConnection",
    "SlackTokenConnection",
    "TenantRequest"
  ],
  "request": {
    "api": "api",
    "operationId": "triggerWorkflow",
    "method": "POST",
    "path": "/v1/workflows/{key}/trigger",
    "args": {
      "path": [
        "key"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "actor",
          "cancellation_key",
          "data",
          "recipients",
          "settings",
          "tenant"
        ]
      }
    }
  }
};

export default tool;
