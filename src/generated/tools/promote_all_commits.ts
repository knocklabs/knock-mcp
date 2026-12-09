// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "promote_all_commits",
  "title": "Promote all changes",
  "description": "Promote all changes across all resources to the target environment from its preceding environment.",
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
      "to_environment": {
        "type": "string",
        "description": "A slug of the target environment to which you want to promote all changes from its directly preceding environment.\n\nFor example, if you have three environments “development”, “staging”, and “production” (in that order), setting this param to “production” will promote all commits not currently in production from staging.\n\nWhen this param is set to `\"development\"`, the `\"branch\"` param must be provided.\n"
      },
      "branch": {
        "type": "string",
        "description": "The slug of the branch to promote all changes from."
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
        "description": "Filter commits to promote by resource type(s). Accepts a single type or array of types. Can be combined with resource_id to filter for specific resources."
      },
      "resource_id": {
        "type": "string",
        "description": "Filter commits to promote by resource identifier. Must be used together with resource_type."
      }
    },
    "required": [
      "to_environment"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "promoteAllCommits",
    "method": "PUT",
    "path": "/v1/commits/promote",
    "args": {
      "path": [],
      "query": [
        "to_environment",
        "branch",
        "resource_type",
        "resource_id"
      ]
    }
  }
};

export default tool;
