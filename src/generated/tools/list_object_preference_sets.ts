// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_object_preference_sets",
  "title": "List preference sets",
  "description": "Returns a paginated list of preference sets for the specified object.",
  "toolset": "preferences",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "object_id": {
        "type": "string",
        "description": "Unique identifier for the object."
      },
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "object_id",
      "collection"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "listObjectPreferenceSets",
    "method": "GET",
    "path": "/v1/objects/{collection}/{object_id}/preferences",
    "args": {
      "path": [
        "object_id",
        "collection"
      ],
      "query": []
    }
  }
};

export default tool;
