// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_message_types",
  "title": "List message types",
  "description": "Returns a paginated list of message types. When the environment is omitted, the account default is used. Root environments share the Development catalog.",
  "toolset": "guides",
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
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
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
    "operationId": "listMessageTypes",
    "method": "GET",
    "path": "/v1/message_types",
    "args": {
      "path": [],
      "query": [
        "environment",
        "branch",
        "after",
        "before",
        "limit"
      ]
    }
  }
};

export default tool;
