// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_variable",
  "title": "Upsert a variable",
  "description": "Creates or updates a variable by key, along with its per-environment overrides. On an update, any attribute or environment that is omitted or null is left unchanged, and an empty string unsets it. The response never includes the value of a secret variable.",
  "toolset": "commits",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "key": {
        "type": "string",
        "description": "The key of the variable to upsert."
      },
      "description": {
        "description": "The description of the variable. When omitted or null on an update, the existing description is kept. An empty string clears it.",
        "type": [
          "string",
          "null"
        ]
      },
      "environment_values": {
        "additionalProperties": {
          "type": [
            "string",
            "null"
          ]
        },
        "description": "A map of root environment slugs to override values. An environment that is omitted or null is left unchanged. An empty string clears the override, so the default value applies.",
        "type": "object"
      },
      "type": {
        "description": "The type of the variable. Required, and it cannot be changed after the variable is created.",
        "enum": [
          "public",
          "secret"
        ],
        "type": "string"
      },
      "value": {
        "description": "The default value of the variable. Required when creating a variable, unless `environment_values` sets a value for at least one environment. When omitted or null on an update, the existing value is kept. An empty string clears the default value.",
        "type": [
          "string",
          "null"
        ]
      }
    },
    "required": [
      "key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "upsertVariable",
    "method": "PUT",
    "path": "/v1/variables/{key}",
    "args": {
      "path": [
        "key"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "description",
          "environment_values",
          "type",
          "value"
        ]
      }
    }
  }
};

export default tool;
