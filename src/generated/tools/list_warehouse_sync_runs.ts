// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_warehouse_sync_runs",
  "title": "List warehouse sync runs",
  "description": "Returns the most recent runs of a warehouse sync, newest first.",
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
      "warehouse_sync_key": {
        "type": "string",
        "description": "The key of the warehouse sync."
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
    "operationId": "listWarehouseSyncRuns",
    "method": "GET",
    "path": "/v1/warehouse_syncs/{warehouse_sync_key}/runs",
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
