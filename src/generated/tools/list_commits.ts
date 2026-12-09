// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_commits",
  "title": "List commits",
  "description": "Returns a paginated list of commits in a given environment. The commits are ordered from most recent first.",
  "toolset": "commits",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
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
      "promoted": {
        "type": "boolean",
        "description": "Whether to show commits in the given environment that have not been promoted to the subsequent environment (false) or commits which have been promoted (true)."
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
        "description": "Filter commits by resource type(s). Accepts a single type or array of types. Can be combined with resource_id to filter for specific resources."
      },
      "resource_id": {
        "type": "string",
        "description": "Filter commits by resource identifier. Must be used together with resource_type. For most resources, this will be the resource key. In the case of translations, this will be the locale code and namespace, separated by a `/`. For example, `en/courses` or `en`."
      },
      "promote_group_id": {
        "format": "uuid",
        "type": "string",
        "description": "Filter commits to those created by a single promote. Every commit copied into an environment by the same promote shares one `promote_group_id`."
      },
      "promoted_from_environment": {
        "type": "string",
        "description": "Filter promoted commits by the slug of the environment or branch they were promoted from."
      },
      "since": {
        "format": "date-time",
        "type": "string",
        "description": "Only return commits created at or after this RFC 3339 timestamp. Useful for catching up after missed webhooks."
      },
      "until": {
        "format": "date-time",
        "type": "string",
        "description": "Only return commits created at or before this RFC 3339 timestamp."
      },
      "after": {
        "type": "string",
        "description": "The cursor to fetch entries after."
      },
      "before": {
        "type": "string",
        "description": "The cursor to fetch entries before."
      },
      "limit": {
        "type": "integer",
        "description": "The number of entries to fetch per-page."
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "listCommits",
    "method": "GET",
    "path": "/v1/commits",
    "args": {
      "path": [],
      "query": [
        "environment",
        "branch",
        "promoted",
        "resource_type",
        "resource_id",
        "promote_group_id",
        "promoted_from_environment",
        "since",
        "until",
        "after",
        "before",
        "limit"
      ]
    }
  }
};

export default tool;
