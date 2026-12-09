// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "validate_warehouse_sync",
  "title": "Validate a warehouse sync",
  "description": "Checks a warehouse sync payload the way an upsert would, without saving it. Returns the payload as sent.",
  "toolset": "data_sources",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "warehouse_sync_key"
    ],
    "properties": {
      "warehouse_sync_key": {
        "type": "string",
        "description": "The key of the warehouse sync to validate."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "warehouse_sync": {
        "type": "object",
        "description": "A warehouse sync payload for upsert or validate. Fields left out keep their current values. `warehouse_key`, `target_type`, and `target` are required to create a sync and can't change after. Change `enabled` and `frequency_minutes` with the settings endpoint.",
        "properties": {
          "change_tracking": {
            "$ref": "#/$defs/WarehouseSyncChangeTracking"
          },
          "description": {
            "description": "An optional description of the sync. Maximum of 280 characters allowed.",
            "type": [
              "string",
              "null"
            ]
          },
          "mappings": {
            "description": "How columns map to Knock fields.",
            "items": {
              "$ref": "#/$defs/WarehouseSyncMapping"
            },
            "type": "array"
          },
          "name": {
            "description": "The name of the sync. Must be at minimum 1 character and at maximum 255 characters in length.",
            "type": "string"
          },
          "primary_key_column": {
            "description": "The column that uniquely identifies each row.",
            "type": [
              "string",
              "null"
            ]
          },
          "source": {
            "$ref": "#/$defs/WarehouseSyncSource"
          },
          "target": {
            "$ref": "#/$defs/WarehouseSyncTarget"
          },
          "target_type": {
            "description": "What each row becomes in Knock. Can't change after creation.",
            "enum": [
              "user",
              "tenant",
              "object",
              "static_audience_membership",
              "subscription"
            ],
            "type": "string"
          },
          "version_id": {
            "description": "The `version_id` of the sync you last read. When it isn't the current version, someone saved since, and the request is refused.",
            "format": "uuid",
            "type": "string"
          },
          "warehouse_key": {
            "description": "The key of the warehouse the sync reads from. Can't change after creation.",
            "type": "string"
          }
        }
      }
    },
    "$defs": {
      "WarehouseSyncChangeTracking": {
        "description": "How the sync detects changed and deleted rows.",
        "properties": {
          "is_deleted_column": {
            "description": "A boolean column that marks a row as deleted. Requires `last_modified_column`.",
            "type": [
              "string",
              "null"
            ]
          },
          "last_modified_column": {
            "description": "A timestamp column that changes whenever a row changes. With it, each run reads only rows changed since the last run.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "type": "object"
      },
      "WarehouseSyncMapping": {
        "description": "Maps one column from the warehouse to one field in Knock.",
        "properties": {
          "on_null": {
            "default": "set_null",
            "description": "What to do when the column is `NULL`. `set_null` clears the Knock field, and `preserve` keeps its current value.",
            "enum": [
              "set_null",
              "preserve"
            ],
            "type": "string"
          },
          "source_column": {
            "description": "The column to read. Can be a dotted path into an object column, such as `PROPERTIES.plan`.",
            "type": "string"
          },
          "target_field": {
            "description": "The Knock field to write the value to.",
            "type": "string"
          }
        },
        "required": [
          "source_column",
          "target_field"
        ],
        "type": "object"
      },
      "WarehouseSyncSource": {
        "description": "The rows a warehouse sync reads: a table or view (`relation`), or the result of a SQL query (`sql`).",
        "properties": {
          "mode": {
            "description": "Whether the sync reads a table or view, or a SQL query.",
            "enum": [
              "relation",
              "sql"
            ],
            "type": "string"
          },
          "name": {
            "description": "The name of the table or view. Required when `mode` is `relation`.",
            "type": [
              "string",
              "null"
            ]
          },
          "query": {
            "description": "The SQL query to read. Required when `mode` is `sql`.",
            "type": [
              "string",
              "null"
            ]
          },
          "schema": {
            "description": "The schema of the table or view. Required when `mode` is `relation`.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "mode"
        ],
        "type": "object"
      },
      "WarehouseSyncTarget": {
        "description": "The collection or audience the sync writes to. `object` and `subscription` syncs set `collection`, and `static_audience_membership` syncs set `audience_key`. Null for `user` and `tenant` syncs.",
        "properties": {
          "audience_key": {
            "description": "The key of the static audience the rows become members of.",
            "type": [
              "string",
              "null"
            ]
          },
          "collection": {
            "description": "The object collection the rows are written to.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "type": [
          "object",
          "null"
        ]
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "validateWarehouseSync",
    "method": "PUT",
    "path": "/v1/warehouse_syncs/{warehouse_sync_key}/validate",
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
          "warehouse_sync"
        ]
      }
    }
  }
};

export default tool;
