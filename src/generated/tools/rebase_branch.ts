// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "rebase_branch",
  "title": "Rebase a branch",
  "description": "Rebases a branch onto the development environment, bringing in new and updated resources while preserving commits made on the branch.",
  "toolset": "commits",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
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
        "description": "The slug of the branch to rebase."
      }
    },
    "required": [
      "branch_slug"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "rebaseBranch",
    "method": "PUT",
    "path": "/v1/branches/{branch_slug}/rebase",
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
