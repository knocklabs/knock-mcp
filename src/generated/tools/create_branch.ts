// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "create_branch",
  "title": "Create a branch",
  "description": "Creates a new branch off of the development environment with the given slug.",
  "toolset": "commits",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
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
        "description": "The slug for the new branch to create."
      }
    },
    "required": [
      "branch_slug"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "createBranch",
    "method": "POST",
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
