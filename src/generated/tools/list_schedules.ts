// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_schedules",
  "title": "List schedules",
  "description": "Returns a paginated list of schedules for the current environment, filtered by workflow and optionally by recipients and tenant.",
  "toolset": "schedules",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "workflow": {
        "type": "string",
        "description": "Filter by workflow key."
      },
      "recipients[]": {
        "description": "Filter by recipient references.",
        "items": {
          "$ref": "#/$defs/RecipientReference"
        },
        "type": "array"
      },
      "tenant": {
        "type": "string",
        "description": "Filter by tenant ID."
      },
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
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "workflow"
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
    "operationId": "listSchedules",
    "method": "GET",
    "path": "/v1/schedules",
    "args": {
      "path": [],
      "query": [
        "workflow",
        "recipients[]",
        "tenant",
        "after",
        "before",
        "page_size"
      ]
    }
  }
};

export default tool;
