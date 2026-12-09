// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "anyOf": [
    {
      "$ref": "#/$defs/WorkflowWebhookStep"
    },
    {
      "$ref": "#/$defs/WorkflowInAppFeedStep"
    },
    {
      "$ref": "#/$defs/WorkflowInAppGuideStep"
    },
    {
      "$ref": "#/$defs/WorkflowChatStep"
    },
    {
      "$ref": "#/$defs/WorkflowSmsStep"
    },
    {
      "$ref": "#/$defs/WorkflowPushStep"
    },
    {
      "$ref": "#/$defs/WorkflowEmailStep"
    },
    {
      "$ref": "#/$defs/WorkflowAIAgentStep"
    },
    {
      "$ref": "#/$defs/WorkflowDelayStep"
    },
    {
      "$ref": "#/$defs/WorkflowWaitForEventStep"
    },
    {
      "$ref": "#/$defs/WorkflowBatchStep"
    },
    {
      "$ref": "#/$defs/WorkflowFetchStep"
    },
    {
      "$ref": "#/$defs/WorkflowUpdateDataStep"
    },
    {
      "$ref": "#/$defs/WorkflowUpdateObjectStep"
    },
    {
      "$ref": "#/$defs/WorkflowUpdateTenantStep"
    },
    {
      "$ref": "#/$defs/WorkflowUpdateUserStep"
    },
    {
      "$ref": "#/$defs/WorkflowThrottleStep"
    },
    {
      "$ref": "#/$defs/WorkflowBranchStep"
    },
    {
      "$ref": "#/$defs/WorkflowRandomCohortStep"
    },
    {
      "$ref": "#/$defs/WorkflowTriggerWorkflowStep"
    }
  ],
  "description": "A step within a workflow. Each workflow step, regardless of its type, share a common set of core attributes (`type`, `ref`, `name`, `description`, `conditions`).",
  "type": "object"
};

export default def;
