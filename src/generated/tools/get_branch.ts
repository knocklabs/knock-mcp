// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_branch",
  "title": "Get a branch",
  "description": "Returns a single branch by the `branch_slug`.",
  "toolset": "commits",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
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
        "description": "The slug of the branch to retrieve."
      }
    },
    "required": [
      "branch_slug"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getBranch",
    "method": "GET",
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
