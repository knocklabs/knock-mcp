// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_warehouse",
  "title": "Upsert a warehouse",
  "description": "Creates a warehouse, or updates its name or connection if it exists. A warehouse belongs to the project and is shared by every environment. Its `type` can't change after it's created. Connection fields left out keep their current values.\n\nA Postgres `password` or a Databricks `client_secret` is write-only: Knock passes it to the warehouse service and never stores or returns it. Send it again with any change to the connection. A save with a secret tests the connection before returning. Otherwise, the connection is tested in the background. Either way, check `connection_status` for the result, since a failed connection still saves.\n\nRequires permission to manage extensions. On an account that restricts production changes, a warehouse a production sync reads from can't be changed through the API.",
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
        "description": "The key of the warehouse to upsert."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "warehouse": {
        "$ref": "#/$defs/WarehouseRequest"
      }
    },
    "required": [
      "warehouse_key"
    ],
    "$defs": {
      "WarehouseRequest": {
        "description": "A warehouse payload for upsert. Fields left out keep their current values. `name` and `type` are required to create a warehouse, and `type` can't change after. A warehouse can be created without `connection_settings` and connected later.",
        "properties": {
          "connection_settings": {
            "additionalProperties": true,
            "description": "How Knock connects to the warehouse. The fields depend on the type. Redshift: `host`, `port`, `database`, `username`, `cluster_identifier`, `region`, and `iam_role_arn`, with optional `ssh_tunnel_host`, `ssh_tunnel_port`, `ssh_tunnel_username`, and `ssh_public_key`. Snowflake: `host`, `port`, `database`, `username`, and an optional `public_key`. Postgres: `host`, `port`, `database`, `username`, and `password`, with the same optional SSH tunnel fields as Redshift. BigQuery: `project_id`, `region`, and `service_account_email`. Databricks: `host`, `port`, `http_path`, `catalog`, `client_id`, and `client_secret`. Left out, Knock generates the Snowflake `public_key`, or the `ssh_public_key` for an SSH tunnel, and returns it for you to install. The `password` and `client_secret` are write-only, and needed again with any change to the connection. Fields left out keep their current values.",
            "type": "object"
          },
          "name": {
            "description": "The name of the warehouse.",
            "type": "string"
          },
          "type": {
            "description": "The type of data warehouse.",
            "enum": [
              "redshift",
              "snowflake",
              "postgres",
              "bigquery",
              "databricks"
            ],
            "type": "string"
          }
        },
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "upsertWarehouse",
    "method": "PUT",
    "path": "/v1/warehouses/{warehouse_key}",
    "args": {
      "path": [
        "warehouse_key"
      ],
      "query": [
        "environment"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "warehouse"
        ]
      }
    }
  }
};

export default tool;
