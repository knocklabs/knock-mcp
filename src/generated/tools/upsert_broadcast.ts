// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_broadcast",
  "title": "Upsert a broadcast",
  "description": "Create or update a broadcast. Call validate_broadcast first to check a definition without saving it. Saving never sends; use send_broadcast for that.",
  "toolset": "broadcasts",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "broadcast_key"
    ],
    "properties": {
      "broadcast_key": {
        "type": "string",
        "description": "The key of the broadcast."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "broadcast": {
        "type": "object",
        "description": "A broadcast request for upserting a broadcast.",
        "required": [
          "name",
          "steps"
        ],
        "properties": {
          "categories": {
            "description": "A list of categories that the broadcast belongs to.",
            "items": {
              "type": "string"
            },
            "type": "array"
          },
          "description": {
            "description": "An arbitrary string attached to a broadcast object. Useful for adding notes about the broadcast for internal purposes. Maximum of 280 characters allowed.",
            "type": "string"
          },
          "name": {
            "description": "A name for the broadcast. Must be at maximum 255 characters in length.",
            "type": "string"
          },
          "scheduled_at": {
            "description": "The timestamp of when the broadcast is scheduled to be sent.",
            "format": "date-time",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "A map of broadcast settings.",
            "properties": {
              "is_commercial": {
                "description": "Whether the broadcast is commercial. Defaults to true.",
                "type": "boolean"
              },
              "override_preferences": {
                "description": "Whether to ignore recipient preferences for a given type of notification. If true, will send for every channel in the workflow even if the recipient has opted out of a certain kind. Defaults to false.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "steps": {
            "description": "A list of broadcast step objects in the broadcast. Broadcasts only support channel, branch, and delay steps. Full schema: call get_tool_schema with {\"tool\": \"upsert_broadcast\", \"field\": \"broadcast.steps\"} before building this value.",
            "type": "array",
            "items": {
              "type": "object"
            }
          },
          "tags": {
            "description": "A list of resource tags attached to the broadcast. Tags must exist in the project's tag catalog.",
            "items": {
              "type": "string"
            },
            "type": "array"
          },
          "target_audience_key": {
            "description": "The key of the audience to target for this broadcast.",
            "type": "string"
          }
        }
      }
    }
  },
  "summarizedFields": [
    "broadcast.steps"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "broadcast_key": {
        "type": "string",
        "description": "The key of the broadcast."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "broadcast": {
        "$ref": "#/$defs/BroadcastRequest"
      }
    },
    "required": [
      "broadcast_key"
    ]
  },
  "definitions": [
    "BroadcastRequest",
    "ChatChannelSettings",
    "ChatTemplate",
    "Condition",
    "ConditionGroup",
    "ConditionGroupAllMatch",
    "ConditionGroupAnyMatch",
    "DelayTimeWindow",
    "Duration",
    "EmailButtonSetBlock",
    "EmailButtonSetBlockButton",
    "EmailChannelSettings",
    "EmailDividerBlock",
    "EmailHtmlBlock",
    "EmailImageBlock",
    "EmailMarkdownBlock",
    "EmailPartialBlock",
    "EmailTemplate",
    "EmailVisualBlocks",
    "InAppFeedChannelSettings",
    "InAppFeedTemplate",
    "PushChannelSettings",
    "PushTemplate",
    "RequestTemplate",
    "SendWindow",
    "SmsChannelSettings",
    "SmsTemplate",
    "WebhookTemplate",
    "WorkflowAIAgentStep",
    "WorkflowBatchStep",
    "WorkflowBranchStep",
    "WorkflowChatStep",
    "WorkflowDelayStep",
    "WorkflowEmailStep",
    "WorkflowFetchStep",
    "WorkflowInAppFeedStep",
    "WorkflowInAppGuideStep",
    "WorkflowPushStep",
    "WorkflowRandomCohortStep",
    "WorkflowRandomCohortStepBranch",
    "WorkflowSmsStep",
    "WorkflowStep",
    "WorkflowThrottleStep",
    "WorkflowTriggerWorkflowStep",
    "WorkflowUpdateDataStep",
    "WorkflowUpdateObjectStep",
    "WorkflowUpdateTenantStep",
    "WorkflowUpdateUserStep",
    "WorkflowWaitForEventAudienceEvent",
    "WorkflowWaitForEventIntegrationSourceEvent",
    "WorkflowWaitForEventMessageEvent",
    "WorkflowWaitForEventRecipientEvent",
    "WorkflowWaitForEventStep",
    "WorkflowWaitForEventWorkflowEvent",
    "WorkflowWebhookStep"
  ],
  "request": {
    "api": "mapi",
    "operationId": "upsertBroadcast",
    "method": "PUT",
    "path": "/v1/broadcasts/{broadcast_key}",
    "args": {
      "path": [
        "broadcast_key"
      ],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "broadcast"
        ]
      }
    }
  }
};

export default tool;
