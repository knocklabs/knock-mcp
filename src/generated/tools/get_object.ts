// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_object",
  "title": "Get an object",
  "description": "Retrieves a specific object by its ID from the specified collection. Returns the object with all its properties.",
  "toolset": "objects",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "id": {
        "type": "string",
        "description": "Unique identifier for the object."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "collection",
      "id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "getObject",
    "method": "GET",
    "path": "/v1/objects/{collection}/{id}",
    "args": {
      "path": [
        "collection",
        "id"
      ],
      "query": []
    }
  }
};

export default tool;
