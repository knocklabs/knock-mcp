// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_workflow_recipient_runs",
  "title": "List workflow recipient runs",
  "description": "Returns a paginated list of workflow recipient runs for the current environment.",
  "toolset": "workflow_runs",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "after": {
        "type": "string",
        "description": "The cursor to fetch entries after."
      },
      "before": {
        "type": "string",
        "description": "The cursor to fetch entries before."
      },
      "page_size": {
        "type": "integer",
        "description": "The number of items per page (defaults to 50)."
      },
      "workflow": {
        "type": "string",
        "description": "Limits the results to workflow recipient runs for the given workflow key."
      },
      "status": {
        "items": {
          "enum": [
            "queued",
            "processing",
            "paused",
            "completed",
            "cancelled",
            "exited"
          ],
          "type": "string"
        },
        "type": "array",
        "description": "Limits the results to workflow recipient runs with the given status."
      },
      "tenant": {
        "type": "string",
        "description": "Limits the results to workflow recipient runs for the given tenant."
      },
      "has_errors": {
        "type": "boolean",
        "description": "Limits the results to workflow recipient runs that have errors."
      },
      "recipient": {
        "$ref": "#/$defs/RecipientReference",
        "description": "Limits the results to workflow recipient runs for the given recipient. Accepts a user ID string or an object reference with `id` and `collection`."
      },
      "starting_at": {
        "format": "date-time",
        "type": "string",
        "description": "Limits the results to workflow recipient runs started after the given date."
      },
      "ending_at": {
        "format": "date-time",
        "type": "string",
        "description": "Limits the results to workflow recipient runs started before the given date."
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
  "request": {
    "api": "api",
    "operationId": "listWorkflowRecipientRuns",
    "method": "GET",
    "path": "/v1/workflow_recipient_runs",
    "args": {
      "path": [],
      "query": [
        "after",
        "before",
        "page_size",
        "workflow",
        "status",
        "tenant",
        "has_errors",
        "recipient",
        "starting_at",
        "ending_at"
      ]
    }
  }
};

export default tool;
