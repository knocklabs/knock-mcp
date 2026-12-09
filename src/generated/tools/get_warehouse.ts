// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_warehouse",
  "title": "Get a warehouse",
  "description": "Retrieve a warehouse by its key.",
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
      "warehouse_key": {
        "type": "string",
        "description": "The key of the warehouse to retrieve."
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
    "operationId": "getWarehouse",
    "method": "GET",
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
