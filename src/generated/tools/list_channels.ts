// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_channels",
  "title": "List channels",
  "description": "Returns a paginated list of channels. Note: the list of channels is across the entire account, not scoped to an environment.",
  "toolset": "channels",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "id": {
        "format": "uuid",
        "type": "string",
        "description": "A channel id to filter the results by."
      },
      "include": {
        "items": {
          "enum": [
            "environment_settings"
          ],
          "type": "string"
        },
        "type": "array",
        "description": "Associated resources to include in the response. Accepts `environment_settings` to include per-environment channel configuration."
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
    "operationId": "listChannels",
    "method": "GET",
    "path": "/v1/channels",
    "args": {
      "path": [],
      "query": [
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
