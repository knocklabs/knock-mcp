// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "update_warehouse_sync_settings",
  "title": "Update a warehouse sync's settings",
  "description": "Pauses or resumes a warehouse sync, or changes how often it runs. Settings take effect right away and don't need a publish.",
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
        "description": "The key of the warehouse sync to update."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "enabled": {
        "description": "Whether the sync runs on its schedule.",
        "type": "boolean"
      },
      "frequency_minutes": {
        "description": "How often the sync runs, in minutes.",
        "enum": [
          10,
          15,
          60,
          360,
          720,
          1440
        ],
        "type": "integer"
      }
    },
    "required": [
      "warehouse_sync_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "updateWarehouseSyncSettings",
    "method": "PUT",
    "path": "/v1/warehouse_syncs/{warehouse_sync_key}/settings",
    "args": {
      "path": [
        "warehouse_sync_key"
      ],
      "query": [
        "environment"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "enabled",
          "frequency_minutes"
        ]
      }
    }
  }
};

export default tool;
