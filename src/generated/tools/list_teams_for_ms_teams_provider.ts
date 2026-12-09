// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_teams_for_ms_teams_provider",
  "title": "List teams",
  "description": "Get a list of teams belonging to the Microsoft Entra tenant. By default, archived and private channels are excluded from the results.",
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
        "description": "The ID of the Knock Microsoft Teams channel to get teams for."
      },
      "ms_teams_tenant_object": {
        "type": "string",
        "description": "A JSON encoded string containing the Microsoft Teams tenant object reference."
      },
      "query_options.$filter": {
        "type": "string",
        "description": "[OData param](https://learn.microsoft.com/en-us/graph/query-parameters) passed to the Microsoft Graph API to filter teams."
      },
      "query_options.$select": {
        "type": "string",
        "description": "[OData param](https://learn.microsoft.com/en-us/graph/query-parameters) passed to the Microsoft Graph API to select fields on a team."
      },
      "query_options.$top": {
        "type": "integer",
        "description": "[OData param](https://learn.microsoft.com/en-us/graph/query-parameters) passed to the Microsoft Graph API to limit the number of teams returned."
      },
      "query_options.$skiptoken": {
        "type": "string",
        "description": "[OData param](https://learn.microsoft.com/en-us/graph/query-parameters) passed to the Microsoft Graph API to retrieve the next page of results."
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
    "operationId": "listTeamsForMsTeamsProvider",
    "method": "GET",
    "path": "/v1/providers/ms-teams/{channel_id}/teams",
    "args": {
      "path": [
        "channel_id"
      ],
      "query": [
        "ms_teams_tenant_object",
        "query_options.$filter",
        "query_options.$select",
        "query_options.$top",
        "query_options.$skiptoken"
      ]
    }
  }
};

export default tool;
