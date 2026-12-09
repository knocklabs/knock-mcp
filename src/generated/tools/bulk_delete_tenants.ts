// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "bulk_delete_tenants",
  "title": "Bulk delete tenants",
  "description": "Delete up to 1,000 tenants at a time in a single operation. This operation cannot be undone.",
  "toolset": "tenants",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "tenant_ids": {
        "items": {
          "type": "string"
        },
        "type": "array",
        "description": "The IDs of the tenants to delete."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "tenant_ids"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "bulkDeleteTenants",
    "method": "POST",
    "path": "/v1/tenants/bulk/delete",
    "args": {
      "path": [],
      "query": [
        "tenant_ids"
      ]
    }
  }
};

export default tool;
