// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "delete_tenant",
  "title": "Delete a tenant",
  "description": "Delete a tenant and all associated data. This operation cannot be undone.",
  "toolset": "tenants",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "id": {
        "type": "string",
        "description": "The unique identifier for the tenant."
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
    "operationId": "deleteTenant",
    "method": "DELETE",
    "path": "/v1/tenants/{id}",
    "args": {
      "path": [
        "id"
      ],
      "query": []
    }
  }
};

export default tool;
