// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_source_logs",
  "title": "List source logs",
  "description": "Returns event logs received by a source in the requested environment. Supports filtering by date/time, event, and log ID.",
  "toolset": "data_sources",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "key": {
        "type": "string",
        "description": "The key of the source whose logs should be listed."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "date": {
        "type": "string",
        "description": "Returns event logs that were produced on this date."
      },
      "starting_at": {
        "format": "date-time",
        "type": "string",
        "description": "Only return source logs at or after this timestamp."
      },
      "ending_at": {
        "format": "date-time",
        "type": "string",
        "description": "Only return source logs at or before this timestamp."
      },
      "event": {
        "type": "string",
        "description": "The event name to filter by."
      },
      "id": {
        "type": "string",
        "description": "The log ID to filter by."
      },
      "include": {
        "items": {
          "enum": [
            "actions"
          ],
          "type": "string"
        },
        "type": "array",
        "description": "Associated resources to include in the response. Accepts `actions` to include the actions executed after receiving each source event."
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
    },
    "required": [
      "key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "listSourceLogs",
    "method": "GET",
    "path": "/v1/sources/{key}/logs",
    "args": {
      "path": [
        "key"
      ],
      "query": [
        "environment",
        "date",
        "starting_at",
        "ending_at",
        "event",
        "id",
        "include",
        "after",
        "before",
        "limit"
      ]
    }
  }
};

export default tool;
