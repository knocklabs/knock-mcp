// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_schema",
  "title": "Get an item schema",
  "description": "Retrieve the configuration for an item schema (`user`, `tenant`, or `object`) in a given environment, including all of its configured properties.",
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
      "item_type": {
        "type": "string",
        "description": "The item schema type to retrieve (`user`, `tenant`, or `object`)."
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
      }
    },
    "required": [
      "item_type"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getSchema",
    "method": "GET",
    "path": "/v1/schemas/{item_type}",
    "args": {
      "path": [
        "item_type"
      ],
      "query": [
        "collection",
        "environment",
        "branch"
      ]
    }
  }
};

export default tool;
