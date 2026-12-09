// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "archive_partial",
  "title": "Archive a partial",
  "description": "Archives a partial by key across all environments, not only the one in the request. The\ntoken needs the `partials:manage` permission in every environment that holds a copy of the\npartial.\n\nArchiving renames the partial's key in every environment, so a new partial can use the key.\nTemplates that reference the archived partial keep using it until their workflow is next\ncommitted, and it can't be added to new templates. Restore it with the unarchive endpoint,\nusing its original key.\n\nReturns a 422 with the code `partial_in_use` while a workflow or an unsent broadcast in any\nenvironment uses the partial. Remove it from them first. Returns a 404 when no live partial\nhas the key, including when it's already archived.",
  "toolset": "templates",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "partial_key": {
        "type": "string",
        "description": "The key of the partial to archive."
      }
    },
    "required": [
      "partial_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "archivePartial",
    "method": "DELETE",
    "path": "/v1/partials/{partial_key}",
    "args": {
      "path": [
        "partial_key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
