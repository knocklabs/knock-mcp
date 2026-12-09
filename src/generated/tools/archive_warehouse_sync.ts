// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "archive_warehouse_sync",
  "title": "Archive a warehouse sync",
  "description": "Archives a warehouse sync in a given environment and stops it from running. A sync lives in one environment, so no other environment is changed. Records it already imported stay in Knock, and its key can be used for a new sync. Archiving can't be undone.\n\nReturns a 404 when no live sync has the key, including when it's already archived.",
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
      "warehouse_sync_key": {
        "type": "string",
        "description": "The key of the warehouse sync to archive."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "warehouse_sync_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "archiveWarehouseSync",
    "method": "DELETE",
    "path": "/v1/warehouse_syncs/{warehouse_sync_key}",
    "args": {
      "path": [
        "warehouse_sync_key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
