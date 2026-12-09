// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_webhooks",
  "title": "List webhooks",
  "description": "Returns a paginated list of outbound webhooks for a given environment.",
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
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "event_type": {
        "type": "string",
        "description": "Filter webhooks by event type in dotted format (e.g. `message.sent`)."
      },
      "active": {
        "type": "boolean",
        "description": "Filter webhooks by active status."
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
    "operationId": "listWebhooks",
    "method": "GET",
    "path": "/v1/webhooks",
    "args": {
      "path": [],
      "query": [
        "environment",
        "event_type",
        "active",
        "after",
        "before",
        "limit"
      ]
    }
  }
};

export default tool;
