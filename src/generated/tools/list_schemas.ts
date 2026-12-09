// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_schemas",
  "title": "List item schemas",
  "description": "Retrieve the configuration for all managed item schemas (`user`, `tenant`, and `object`) in a given environment. Branch-qualified reads return the schemas inherited from the parent environment.",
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
        "description": "Filter schemas by item type (`user`, `tenant`, or `object`)."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "listSchemas",
    "method": "GET",
    "path": "/v1/schemas",
    "args": {
      "path": [],
      "query": [
        "item_type",
        "environment",
        "branch"
      ]
    }
  }
};

export default tool;
