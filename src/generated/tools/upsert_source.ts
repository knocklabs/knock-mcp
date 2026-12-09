// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_source",
  "title": "Upsert a source",
  "description": "Creates or updates a source with environment-specific settings, preprocess scripts, and event mappings.",
  "toolset": "data_sources",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "key"
    ],
    "properties": {
      "key": {
        "type": "string",
        "description": "The key of the source to upsert."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "source": {
        "type": "object",
        "description": "A source request for setting a source and its environment-specific configuration.",
        "required": [
          "name"
        ],
        "properties": {
          "custom_image_url": {
            "description": "An optional URL for a custom image representing the source.",
            "type": [
              "string",
              "null"
            ]
          },
          "description": {
            "description": "An optional description of the source.",
            "type": [
              "string",
              "null"
            ]
          },
          "environment_settings": {
            "description": "Per-environment settings keyed by environment slug. Full schema: call get_tool_schema with {\"tool\": \"upsert_source\", \"field\": \"source.environment_settings\"} before building this value.",
            "type": "object"
          },
          "name": {
            "description": "The human-readable name of the source.",
            "type": "string"
          },
          "preconfigured_provider": {
            "description": "When creating a source, bootstraps configuration from a preconfigured provider template. Ignored when updating an existing source.",
            "type": "string"
          }
        }
      }
    }
  },
  "summarizedFields": [
    "source.environment_settings"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "key": {
        "type": "string",
        "description": "The key of the source to upsert."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "source": {
        "$ref": "#/$defs/SourceRequest"
      }
    },
    "required": [
      "key"
    ]
  },
  "definitions": [
    "SourcePreprocessScript",
    "SourceRequest"
  ],
  "request": {
    "api": "mapi",
    "operationId": "upsertSource",
    "method": "PUT",
    "path": "/v1/sources/{key}",
    "args": {
      "path": [
        "key"
      ],
      "query": [
        "environment"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "source"
        ]
      }
    }
  }
};

export default tool;
