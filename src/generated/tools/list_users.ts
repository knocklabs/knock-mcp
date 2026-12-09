// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_users",
  "title": "List users",
  "description": "Retrieve a paginated list of users in the environment. Defaults to 50 users per page.",
  "toolset": "users",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "include": {
        "items": {
          "enum": [
            "preferences"
          ],
          "type": "string"
        },
        "type": "array",
        "description": "Associated resources to include in the response."
      },
      "order": {
        "enum": [
          "asc",
          "desc"
        ],
        "type": "string",
        "description": "Sort by insertion order. Pass `asc` for oldest first, or `desc` for newest first. Defaults to oldest first when omitted."
      },
      "after": {
        "type": "string",
        "description": "The cursor to fetch entries after."
      },
      "before": {
        "type": "string",
        "description": "The cursor to fetch entries before."
      },
      "page_size": {
        "type": "integer",
        "description": "The number of items per page (defaults to 50)."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    }
  },
  "request": {
    "api": "api",
    "operationId": "listUsers",
    "method": "GET",
    "path": "/v1/users",
    "args": {
      "path": [],
      "query": [
        "include",
        "order",
        "after",
        "before",
        "page_size"
      ]
    }
  }
};

export default tool;
