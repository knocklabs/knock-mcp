// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "bulk_delete_objects",
  "title": "Bulk delete objects",
  "description": "Bulk deletes objects from the specified collection.",
  "toolset": "objects",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "object_ids": {
        "description": "List of object IDs to delete.",
        "items": {
          "type": "string"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "collection",
      "object_ids"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "bulkDeleteObjects",
    "method": "POST",
    "path": "/v1/objects/{collection}/bulk/delete",
    "args": {
      "path": [
        "collection"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "object_ids"
        ]
      }
    }
  }
};

export default tool;
