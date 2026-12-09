// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "slack_provider_auth_check",
  "title": "Check auth",
  "description": "Check if a Slack channel is authenticated.",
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
        "description": "The ID of the Knock Slack channel to check."
      },
      "access_token_object": {
        "type": "string",
        "description": "A JSON encoded string containing the access token object reference."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "channel_id",
      "access_token_object"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "slackProviderAuthCheck",
    "method": "GET",
    "path": "/v1/providers/slack/{channel_id}/auth_check",
    "args": {
      "path": [
        "channel_id"
      ],
      "query": [
        "access_token_object"
      ]
    }
  }
};

export default tool;
