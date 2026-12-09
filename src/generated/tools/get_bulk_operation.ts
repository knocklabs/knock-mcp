// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_bulk_operation",
  "title": "Get bulk operation",
  "description": "Retrieves a bulk operation (if it exists) and displays the current state of it.",
  "toolset": "bulk_operations",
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
        "format": "uuid",
        "type": "string",
        "description": "The ID of the bulk operation to retrieve."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "getBulkOperation",
    "method": "GET",
    "path": "/v1/bulk_operations/{id}",
    "args": {
      "path": [
        "id"
      ],
      "query": []
    }
  }
};

export default tool;
