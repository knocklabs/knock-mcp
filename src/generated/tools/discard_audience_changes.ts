// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "discard_audience_changes",
  "title": "Discard an audience's uncommitted changes",
  "description": "Discards the uncommitted changes to an audience in a given environment, returning it to its\nlast committed version. Other environments aren't changed.\n\nReturns the audience unchanged when it has no uncommitted changes. Returns a 422 when the\naudience has never been committed, or can't be changed in the environment. Audiences aren't\nbranched, so passing a `branch` returns a 422.",
  "toolset": "audiences",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "audience_key": {
        "type": "string",
        "description": "The key of the audience."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "audience_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "discardAudienceChanges",
    "method": "PUT",
    "path": "/v1/audiences/{audience_key}/discard",
    "args": {
      "path": [
        "audience_key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
