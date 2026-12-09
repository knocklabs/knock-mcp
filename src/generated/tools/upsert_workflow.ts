// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_workflow",
  "title": "Upsert a workflow",
  "description": "Create or update a workflow. For multi-step edits, prefer start_knock_agent. Call validate_workflow first to check a definition without saving it.",
  "toolset": "workflows",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "workflow_key"
    ],
    "properties": {
      "workflow_key": {
        "type": "string",
        "description": "The key of the workflow."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "force": {
        "type": "boolean",
        "description": "When set to true, forces the upsert to override existing content regardless of environment restrictions. This bypasses the development-only environment check and origin environment checks."
      },
      "commit": {
        "type": "boolean",
        "description": "Whether to commit the resource at the same time as modifying it."
      },
      "commit_message": {
        "type": "string",
        "description": "The message to commit the resource with, only used if `commit` is `true`."
      },
      "allow_empty": {
        "type": "boolean",
        "description": "When used with commit, creates a new version with identical content and commits it if there are no unpublished changes."
      },
      "workflow": {
        "type": "object",
        "description": "A workflow request for upserting a workflow.",
        "required": [
          "name",
          "steps"
        ],
        "properties": {
          "categories": {
            "description": "A list of [categories](https://docs.knock.app/concepts/workflows#workflow-categories) that the workflow belongs to.",
            "items": {
              "type": "string"
            },
            "type": "array"
          },
          "conditions": {
            "description": "A conditions object that describes one or more conditions to be met for the workflow to be executed. (optional). Full schema: call get_tool_schema with {\"tool\": \"upsert_workflow\", \"field\": \"workflow.conditions\"} before building this value.",
            "type": "object"
          },
          "description": {
            "description": "An arbitrary string attached to a workflow object. Useful for adding notes about the workflow for internal purposes. Maximum of 280 characters allowed.",
            "type": "string"
          },
          "exit_criteria": {
            "description": "Exits in-flight workflow runs when any entry matches. Each entry is a goal condition. At most five entries. Full schema: call get_tool_schema with {\"tool\": \"upsert_workflow\", \"field\": \"workflow.exit_criteria\"} before building this value.",
            "type": [
              "array",
              "null"
            ]
          },
          "name": {
            "description": "A name for the workflow. Must be at maximum 255 characters in length.",
            "type": "string"
          },
          "settings": {
            "description": "A map of workflow settings.",
            "properties": {
              "is_commercial": {
                "description": "Whether the workflow is commercial. Defaults to false.",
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
            "description": "A list of workflow step objects in the workflow. Full schema: call get_tool_schema with {\"tool\": \"upsert_workflow\", \"field\": \"workflow.steps\"} before building this value.",
            "type": "array",
            "items": {
              "type": "object"
            }
          },
          "tags": {
            "description": "Use tags to organize resources internally within your account. For example, by team or product area.",
            "items": {
              "type": "string"
            },
            "type": "array"
          },
          "trigger_data_json_schema": {
            "additionalProperties": true,
            "description": "A JSON schema for the expected structure of the workflow trigger's `data` payload (available in templates as `{{ data.field_name }}`). Used to validate trigger requests. Read more in the [docs](https://docs.knock.app/developer-tools/validating-trigger-data).",
            "type": "object"
          },
          "trigger_events": {
            "description": "Events that automatically trigger this workflow: audience triggers (a user enters an audience) or source event triggers (an event is received from an integration source). All entries must share the same `type`. Omit or pass an empty list for workflows triggered via the API. Full schema: call get_tool_schema with {\"tool\": \"upsert_workflow\", \"field\": \"workflow.trigger_events\"} before building this value.",
            "type": "array",
            "items": {
              "type": "object"
            }
          },
          "trigger_frequency": {
            "description": "The frequency at which the workflow should be triggered. One of: `once_per_recipient`, `once_per_recipient_per_tenant`, `every_trigger`. Defaults to `every_trigger`. Read more in [docs](https://docs.knock.app/send-notifications/triggering-workflows/overview#controlling-workflow-trigger-frequency).",
            "enum": [
              "every_trigger",
              "once_per_recipient",
              "once_per_recipient_per_tenant"
            ],
            "type": "string"
          }
        }
      }
    }
  },
  "summarizedFields": [
    "workflow.conditions",
    "workflow.exit_criteria",
    "workflow.steps",
    "workflow.trigger_events"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "workflow_key": {
        "type": "string",
        "description": "The key of the workflow."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "force": {
        "type": "boolean",
        "description": "When set to true, forces the upsert to override existing content regardless of environment restrictions. This bypasses the development-only environment check and origin environment checks."
      },
      "commit": {
        "type": "boolean",
        "description": "Whether to commit the resource at the same time as modifying it."
      },
      "commit_message": {
        "type": "string",
        "description": "The message to commit the resource with, only used if `commit` is `true`."
      },
      "allow_empty": {
        "type": "boolean",
        "description": "When used with commit, creates a new version with identical content and commits it if there are no unpublished changes."
      },
      "workflow": {
        "$ref": "#/$defs/WorkflowRequest"
      }
    },
    "required": [
      "workflow_key"
    ]
  },
  "definitions": [
    "AudienceTrigger",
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
    "ExitCriteria",
    "ExitCriteriaIntegrationSourceEvent",
    "GoalCompletedEvent",
    "InAppFeedChannelSettings",
    "InAppFeedTemplate",
    "PushChannelSettings",
    "PushTemplate",
    "RequestTemplate",
    "SendWindow",
    "SmsChannelSettings",
    "SmsTemplate",
    "SourceEventTrigger",
    "TriggerParameters",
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
    "WorkflowRequest",
    "WorkflowSmsStep",
    "WorkflowStep",
    "WorkflowThrottleStep",
    "WorkflowTriggerEvents",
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
    "operationId": "upsertWorkflow",
    "method": "PUT",
    "path": "/v1/workflows/{workflow_key}",
    "args": {
      "path": [
        "workflow_key"
      ],
      "query": [
        "environment",
        "branch",
        "force",
        "commit",
        "commit_message",
        "allow_empty"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "workflow"
        ]
      }
    }
  }
};

export default tool;
