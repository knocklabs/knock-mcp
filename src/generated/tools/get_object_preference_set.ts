// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_object_preference_set",
  "title": "Get object preference set",
  "description": "Returns the preference set for the specified object and preference set `id`.",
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
      "id": {
        "default": "default",
        "type": "string",
        "description": "Unique identifier for the preference set."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "object_id",
      "collection",
      "id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "getObjectPreferenceSet",
    "method": "GET",
    "path": "/v1/objects/{collection}/{object_id}/preferences/{id}",
    "args": {
      "path": [
        "object_id",
        "collection",
        "id"
      ],
      "query": []
    }
  }
};

export default tool;
