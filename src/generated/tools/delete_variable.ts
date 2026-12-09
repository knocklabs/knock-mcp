// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "delete_variable",
  "title": "Delete a variable",
  "description": "Deletes a variable and all of its environment overrides. When an environment is specified, only the override for that environment is cleared, so the default value applies there.",
  "toolset": "commits",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "key": {
        "type": "string",
        "description": "The key of the variable to delete."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When provided, only the variable's override for this environment is cleared. When omitted, the whole variable is deleted, which requires `variables:manage` in the account's default environment and in every environment with an override."
      }
    },
    "required": [
      "key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "deleteVariable",
    "method": "DELETE",
    "path": "/v1/variables/{key}",
    "args": {
      "path": [
        "key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
