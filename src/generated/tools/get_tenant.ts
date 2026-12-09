// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_tenant",
  "title": "Get a tenant",
  "description": "Get a tenant by ID.",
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
      "id": {
        "type": "string",
        "description": "The unique identifier for the tenant."
      },
      "resolve_full_preference_settings": {
        "type": "boolean",
        "description": "When true, merges environment-level default preferences into the tenant's `settings.preference_set` field before returning the response. Defaults to false."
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
    "operationId": "getTenant",
    "method": "GET",
    "path": "/v1/tenants/{id}",
    "args": {
      "path": [
        "id"
      ],
      "query": [
        "resolve_full_preference_settings"
      ]
    }
  }
};

export default tool;
