// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_objects",
  "title": "List objects in a collection",
  "description": "Returns a paginated list of objects from the specified collection. Optionally includes preference data for the objects.",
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
      "after": {
        "type": "string",
        "description": "The cursor to fetch entries after."
      },
      "before": {
        "type": "string",
        "description": "The cursor to fetch entries before."
      },
      "page_size": {
        "type": "integer",
        "description": "The number of items per page (defaults to 50)."
      },
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "include": {
        "items": {
          "enum": [
            "preferences"
          ],
          "type": "string"
        },
        "type": "array",
        "description": "Includes preferences of the objects in the response."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "collection"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "listObjects",
    "method": "GET",
    "path": "/v1/objects/{collection}",
    "args": {
      "path": [
        "collection"
      ],
      "query": [
        "after",
        "before",
        "page_size",
        "include"
      ]
    }
  }
};

export default tool;
