// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_channels_for_slack_provider",
  "title": "List channels",
  "description": "List Slack channels for a Slack workspace.",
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
        "description": "The ID of the Knock Slack channel to get channels for."
      },
      "access_token_object": {
        "type": "string",
        "description": "A JSON encoded string containing the access token object reference."
      },
      "query_options.cursor": {
        "type": "string",
        "description": "Paginate through collections of data by setting the cursor parameter to a next_cursor attribute returned by a previous request's response_metadata. Default value fetches the first \"page\" of the collection."
      },
      "query_options.limit": {
        "type": "integer",
        "description": "The maximum number of channels to return. Defaults to 200."
      },
      "query_options.exclude_archived": {
        "type": "boolean",
        "description": "Set to true to exclude archived channels from the list. Defaults to `true` when not explicitly provided."
      },
      "query_options.types": {
        "type": "string",
        "description": "Mix and match channel types by providing a comma-separated list of any combination of public_channel, private_channel, mpim, im. Defaults to `\"public_channel,private_channel\"`. If the user's Slack ID is unavailable, this option is ignored and only public channels are returned."
      },
      "query_options.team_id": {
        "type": "string",
        "description": "Encoded team ID (T1234) to list channels in, required if org token is used."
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
    "operationId": "listChannelsForSlackProvider",
    "method": "GET",
    "path": "/v1/providers/slack/{channel_id}/channels",
    "args": {
      "path": [
        "channel_id"
      ],
      "query": [
        "access_token_object",
        "query_options.cursor",
        "query_options.limit",
        "query_options.exclude_archived",
        "query_options.types",
        "query_options.team_id"
      ]
    }
  }
};

export default tool;
