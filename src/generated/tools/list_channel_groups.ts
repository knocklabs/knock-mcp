// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_channel_groups",
  "title": "List channel groups",
  "description": "Returns a paginated list of channel groups. Note: the list of channel groups is across the entire account, not scoped to an environment.",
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
    "operationId": "listChannelGroups",
    "method": "GET",
    "path": "/v1/channel_groups",
    "args": {
      "path": [],
      "query": [
        "after",
        "before",
        "limit"
      ]
    }
  }
};

export default tool;
