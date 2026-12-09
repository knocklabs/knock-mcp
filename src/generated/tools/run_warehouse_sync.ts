// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "run_warehouse_sync",
  "title": "Run a warehouse sync",
  "description": "Starts a run of the published warehouse sync now, instead of waiting for its schedule. Refused while a run is in progress.",
  "toolset": "data_sources",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "warehouse_sync_key": {
        "type": "string",
        "description": "The key of the warehouse sync to run."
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
    "operationId": "runWarehouseSync",
    "method": "PUT",
    "path": "/v1/warehouse_syncs/{warehouse_sync_key}/run",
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
