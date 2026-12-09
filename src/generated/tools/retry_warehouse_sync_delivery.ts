// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "retry_warehouse_sync_delivery",
  "title": "Retry a warehouse sync's delivery",
  "description": "Delivers the published warehouse sync again after its delivery failed, when its `status` is `delivery_failed`. The last version that delivered keeps running until this succeeds. Refused for any other status.",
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
    "operationId": "retryWarehouseSyncDelivery",
    "method": "PUT",
    "path": "/v1/warehouse_syncs/{warehouse_sync_key}/retry_delivery",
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
