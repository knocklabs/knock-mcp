// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "cancel_workflow",
  "title": "Cancel workflow",
  "description": "Cancels a previously triggered workflow using the provided cancellation key.",
  "toolset": "workflow_runs",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "cancellation_key": {
        "description": "A key that is used to reference a specific workflow trigger request when issuing a [workflow cancellation](https://docs.knock.app/send-notifications/canceling-workflows) request. Must be provided while triggering a workflow in order to enable subsequent cancellation. Should be unique across trigger requests to avoid unintentional cancellations.",
        "type": "string"
      },
      "name": {
        "description": "The key of the workflow to cancel.",
        "type": "string"
      },
      "recipients": {
        "description": "A list of recipients to cancel the notification for. If omitted, cancels for all recipients associated with the cancellation key.",
        "items": {
          "$ref": "#/$defs/RecipientReference"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "name",
      "cancellation_key"
    ],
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
  "request": {
    "api": "api",
    "operationId": "cancelWorkflow",
    "method": "POST",
    "path": "/v1/notify/cancel",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "cancellation_key",
          "name",
          "recipients"
        ]
      }
    }
  }
};

export default tool;
