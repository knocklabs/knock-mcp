// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_tag",
  "title": "Upsert a tag",
  "description": "Creates a tag by name. If a tag with the same name already exists, updates its description and color. Omitted description and color fields are set to null.",
  "toolset": "account",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "name": {
        "type": "string",
        "description": "The name of the tag to upsert."
      },
      "tag": {
        "$ref": "#/$defs/TagRequest"
      }
    },
    "required": [
      "name"
    ],
    "$defs": {
      "TagRequest": {
        "description": "A request to create or update a tag. The tag name is taken from the path. On conflict, omitted description and color fields are set to null.",
        "properties": {
          "color": {
            "description": "An optional hex color for the tag (e.g. #3B82F6).",
            "type": [
              "string",
              "null"
            ]
          },
          "description": {
            "description": "An optional description of the tag.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "upsertTag",
    "method": "PUT",
    "path": "/v1/tags/{name}",
    "args": {
      "path": [
        "name"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "tag"
        ]
      }
    }
  }
};

export default tool;
