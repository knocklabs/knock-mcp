// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "test_warehouse_connection",
  "title": "Test a warehouse's connection",
  "description": "Tests the warehouse's connection now, such as after installing its public key in the warehouse. Returns the warehouse with the result in `connection_status`, `connection_error`, and `last_tested_at`. A Postgres or Databricks connection whose last save failed needs its secret again, so upsert it instead.",
  "toolset": "data_sources",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "warehouse_key": {
        "type": "string",
        "description": "The key of the warehouse to test."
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
    "operationId": "testWarehouseConnection",
    "method": "PUT",
    "path": "/v1/warehouses/{warehouse_key}/test",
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
