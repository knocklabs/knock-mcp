// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_variables",
  "title": "List variables",
  "description": "Returns a list of variables. When an environment is specified, returns per-environment variables. Otherwise, returns project-scoped variables with per-environment overrides.",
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
        "description": "The environment slug. When omitted, the account's default environment is used for authorization while the response remains project-scoped."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "type": {
        "enum": [
          "public",
          "secret"
        ],
        "type": "string",
        "description": "Filter variables by type. Supports 'public' or 'secret'."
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
    "operationId": "listVariables",
    "method": "GET",
    "path": "/v1/variables",
    "args": {
      "path": [],
      "query": [
        "environment",
        "branch",
        "type",
        "after",
        "before",
        "limit"
      ]
    }
  }
};

export default tool;
