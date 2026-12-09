// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "delete_branch",
  "title": "Delete a branch",
  "description": "Deletes a branch by the `branch_slug`.",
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
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch_slug": {
        "type": "string",
        "description": "The slug of the branch to delete."
      }
    },
    "required": [
      "branch_slug"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "deleteBranch",
    "method": "DELETE",
    "path": "/v1/branches/{branch_slug}",
    "args": {
      "path": [
        "branch_slug"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
