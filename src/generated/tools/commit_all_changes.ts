// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "commit_all_changes",
  "title": "Commit all changes",
  "description": "Commit all changes across all resources in the given environment. When writes\nare limited to development, this endpoint accepts the development environment.",
  "toolset": "commits",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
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
      "commit_message": {
        "type": "string",
        "description": "An optional message to include in a commit."
      },
      "allow_empty": {
        "type": "boolean",
        "description": "When used with a single resource_type and resource_id, creates a new version with identical content and commits it if there are no unpublished changes."
      },
      "resource_type": {
        "oneOf": [
          {
            "enum": [
              "audience",
              "email_layout",
              "guide",
              "message_type",
              "partial",
              "reusable_request",
              "translation",
              "workflow"
            ],
            "type": "string"
          },
          {
            "items": {
              "enum": [
                "audience",
                "email_layout",
                "guide",
                "message_type",
                "partial",
                "reusable_request",
                "translation",
                "workflow"
              ],
              "type": "string"
            },
            "type": "array"
          }
        ],
        "description": "Filter changes to commit by resource type(s). Accepts a single type or array of types. Can be combined with resource_id to filter for specific resources."
      },
      "resource_id": {
        "type": "string",
        "description": "Filter changes to commit by resource identifier. Must be used together with resource_type."
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "commitAllChanges",
    "method": "PUT",
    "path": "/v1/commits",
    "args": {
      "path": [],
      "query": [
        "environment",
        "branch",
        "commit_message",
        "allow_empty",
        "resource_type",
        "resource_id"
      ]
    }
  }
};

export default tool;
