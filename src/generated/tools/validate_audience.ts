// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "validate_audience",
  "title": "Validate an audience",
  "description": "Validates an audience payload without persisting it.",
  "toolset": "audiences",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "audience_key"
    ],
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "audience_key": {
        "type": "string",
        "description": "The key of the audience to validate."
      },
      "audience": {
        "description": "An audience object with attributes to create or update an audience. Use `type: static` for audiences with explicitly managed members, or `type: dynamic` for audiences with segment-based membership. Full schema: call get_tool_schema with {\"tool\": \"validate_audience\", \"field\": \"audience\"} before building this value.",
        "type": "object"
      }
    }
  },
  "summarizedFields": [
    "audience"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "audience_key": {
        "type": "string",
        "description": "The key of the audience to validate."
      },
      "audience": {
        "$ref": "#/$defs/AudienceRequest"
      }
    },
    "required": [
      "audience_key"
    ]
  },
  "definitions": [
    "AudienceCondition",
    "AudienceRequest",
    "DynamicAudienceRequest",
    "StaticAudienceRequest"
  ],
  "request": {
    "api": "mapi",
    "operationId": "validateAudience",
    "method": "PUT",
    "path": "/v1/audiences/{audience_key}/validate",
    "args": {
      "path": [
        "audience_key"
      ],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "audience"
        ]
      }
    }
  }
};

export default tool;
