// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "ms_teams_provider_auth_check",
  "title": "Check auth",
  "description": "Check if a connection to Microsoft Teams has been authorized for a given Microsoft Teams tenant object.",
  "toolset": "channel_data",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "channel_id": {
        "type": "string",
        "description": "The ID of the Knock Microsoft Teams channel to check."
      },
      "ms_teams_tenant_object": {
        "type": "string",
        "description": "A JSON encoded string containing the Microsoft Teams tenant object reference."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "channel_id",
      "ms_teams_tenant_object"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "msTeamsProviderAuthCheck",
    "method": "GET",
    "path": "/v1/providers/ms-teams/{channel_id}/auth_check",
    "args": {
      "path": [
        "channel_id"
      ],
      "query": [
        "ms_teams_tenant_object"
      ]
    }
  }
};

export default tool;
