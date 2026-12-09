// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_tenants",
  "title": "List tenants",
  "description": "List tenants for the current environment.",
  "toolset": "tenants",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "tenant_id": {
        "type": "string",
        "description": "Filter tenants by ID."
      },
      "name": {
        "type": "string",
        "description": "Filter tenants by name."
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
    }
  },
  "request": {
    "api": "api",
    "operationId": "listTenants",
    "method": "GET",
    "path": "/v1/tenants",
    "args": {
      "path": [],
      "query": [
        "tenant_id",
        "name",
        "after",
        "before",
        "page_size"
      ]
    }
  }
};

export default tool;
