// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_warehouse_sync",
  "title": "Get a warehouse sync",
  "description": "Retrieve a warehouse sync by its key in a given environment.",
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
        "description": "The key of the warehouse sync to retrieve."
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
    "operationId": "getWarehouseSync",
    "method": "GET",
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
