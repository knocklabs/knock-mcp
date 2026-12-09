// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_schema",
  "title": "Upsert item schema properties",
  "description": "Applies changes for the item schema properties in the request. Omitted properties are left unchanged; hide a property with `visible: false` rather than removing it. The required permissions depend on what changes: changing a property's display settings (`visible`/`description`) requires `item_schemas:manage`; changing a property's type or example, or adding a property, requires `item_schemas:edit`. Adding a property that is already hidden or already has a description requires both.",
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
      "item_type": {
        "type": "string",
        "description": "The item schema type to upsert (`user`, `tenant`, or `object`)."
      },
      "collection": {
        "type": "string",
        "description": "The object collection, required when `item_type` is `object`."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "body": {
        "type": "object"
      }
    },
    "required": [
      "item_type"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "upsertSchema",
    "method": "PUT",
    "path": "/v1/schemas/{item_type}",
    "args": {
      "path": [
        "item_type"
      ],
      "query": [
        "collection",
        "environment",
        "branch"
      ],
      "body": {
        "mode": "nested"
      }
    }
  }
};

export default tool;
