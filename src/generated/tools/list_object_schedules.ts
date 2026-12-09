// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_object_schedules",
  "title": "List object schedules",
  "description": "Returns a paginated list of schedules for an object.",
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
      "id": {
        "type": "string",
        "description": "The ID of the object to list schedules for."
      },
      "collection": {
        "type": "string",
        "description": "The collection of the object to list schedules for."
      },
      "tenant": {
        "type": "string",
        "description": "Filter schedules by tenant id."
      },
      "workflow": {
        "type": "string",
        "description": "Filter schedules by workflow id."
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
      "id",
      "collection"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "listObjectSchedules",
    "method": "GET",
    "path": "/v1/objects/{collection}/{id}/schedules",
    "args": {
      "path": [
        "id",
        "collection"
      ],
      "query": [
        "tenant",
        "workflow",
        "after",
        "before",
        "page_size"
      ]
    }
  }
};

export default tool;
