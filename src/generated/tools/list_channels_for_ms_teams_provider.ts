// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_channels_for_ms_teams_provider",
  "title": "List channels",
  "description": "List the Microsoft Teams channels within a team. By default, archived and private channels are excluded from the results.",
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
        "description": "The ID of the Knock Microsoft Teams channel to get channels for."
      },
      "ms_teams_tenant_object": {
        "type": "string",
        "description": "A JSON encoded string containing the Microsoft Teams tenant object reference."
      },
      "team_id": {
        "type": "string",
        "description": "Microsoft Teams team ID."
      },
      "query_options.$filter": {
        "type": "string",
        "description": "[OData param](https://learn.microsoft.com/en-us/graph/query-parameters) passed to the Microsoft Graph API to filter channels."
      },
      "query_options.$select": {
        "type": "string",
        "description": "[OData param](https://learn.microsoft.com/en-us/graph/query-parameters) passed to the Microsoft Graph API to select specific properties."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "channel_id",
      "ms_teams_tenant_object",
      "team_id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "listChannelsForMsTeamsProvider",
    "method": "GET",
    "path": "/v1/providers/ms-teams/{channel_id}/channels",
    "args": {
      "path": [
        "channel_id"
      ],
      "query": [
        "ms_teams_tenant_object",
        "team_id",
        "query_options.$filter",
        "query_options.$select"
      ]
    }
  }
};

export default tool;
