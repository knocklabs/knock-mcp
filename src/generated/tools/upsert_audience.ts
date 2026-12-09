// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_audience",
  "title": "Upsert an audience",
  "description": "Updates an audience of a given key, or creates a new one if it does not yet exist.",
  "toolset": "audiences",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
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
        "description": "The key of the audience to upsert."
      },
      "force": {
        "type": "boolean",
        "description": "When set to true, forces the upsert to override existing content regardless of environment restrictions. This bypasses the development-only environment check and origin environment checks."
      },
      "commit": {
        "type": "boolean",
        "description": "Whether to commit the resource at the same time as modifying it."
      },
      "commit_message": {
        "type": "string",
        "description": "The message to commit the resource with, only used if `commit` is `true`."
      },
      "allow_empty": {
        "type": "boolean",
        "description": "When used with commit, creates a new version with identical content and commits it if there are no unpublished changes."
      },
      "audience": {
        "description": "An audience object with attributes to create or update an audience. Use `type: static` for audiences with explicitly managed members, or `type: dynamic` for audiences with segment-based membership. Full schema: call get_tool_schema with {\"tool\": \"upsert_audience\", \"field\": \"audience\"} before building this value.",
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
        "description": "The key of the audience to upsert."
      },
      "force": {
        "type": "boolean",
        "description": "When set to true, forces the upsert to override existing content regardless of environment restrictions. This bypasses the development-only environment check and origin environment checks."
      },
      "commit": {
        "type": "boolean",
        "description": "Whether to commit the resource at the same time as modifying it."
      },
      "commit_message": {
        "type": "string",
        "description": "The message to commit the resource with, only used if `commit` is `true`."
      },
      "allow_empty": {
        "type": "boolean",
        "description": "When used with commit, creates a new version with identical content and commits it if there are no unpublished changes."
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
    "operationId": "upsertAudience",
    "method": "PUT",
    "path": "/v1/audiences/{audience_key}",
    "args": {
      "path": [
        "audience_key"
      ],
      "query": [
        "environment",
        "branch",
        "force",
        "commit",
        "commit_message",
        "allow_empty"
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
