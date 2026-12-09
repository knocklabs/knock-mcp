// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_branches",
  "title": "List branches",
  "description": "Returns a paginated list of branches. The branches will be returned in order of their last commit time (newest first).",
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
      "after": {
        "type": "string",
        "description": "The cursor to fetch entries after."
      },
      "before": {
        "type": "string",
        "description": "The cursor to fetch entries before."
      },
      "limit": {
        "type": "integer",
        "description": "The number of entries to fetch per-page."
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "listBranches",
    "method": "GET",
    "path": "/v1/branches",
    "args": {
      "path": [],
      "query": [
        "environment",
        "after",
        "before",
        "limit"
      ]
    }
  }
};

export default tool;
