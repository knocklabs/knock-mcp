// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "archive_warehouse",
  "title": "Archive a warehouse",
  "description": "Archives a warehouse and removes its connection, so its key can be used again. Refused while a sync in any environment uses the warehouse, so archive those syncs first. Archiving can't be undone.\n\nRequires permission to manage extensions.",
  "toolset": "data_sources",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "warehouse_key": {
        "type": "string",
        "description": "The key of the warehouse to archive."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "warehouse_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "archiveWarehouse",
    "method": "DELETE",
    "path": "/v1/warehouses/{warehouse_key}",
    "args": {
      "path": [
        "warehouse_key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
