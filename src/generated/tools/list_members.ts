// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_members",
  "title": "List members",
  "description": "Returns a paginated list of members for the current account. Optionally filter by role.",
  "toolset": "account",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "role": {
        "type": "string",
        "description": "Filter members by role. One of: owner, admin, member, production_only_member, billing, support."
      },
      "email": {
        "type": "string",
        "description": "Filter members by email address (exact match)."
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
    "operationId": "listMembers",
    "method": "GET",
    "path": "/v1/members",
    "args": {
      "path": [],
      "query": [
        "role",
        "email",
        "after",
        "before",
        "limit"
      ]
    }
  }
};

export default tool;
