// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "mark_user_guide_as_archived",
  "title": "Mark guide as archived",
  "description": "Records that a guide has been archived by a user, triggering any associated archived events.",
  "toolset": "user_guides",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "user_id": {
        "type": "string",
        "description": "The unique identifier of the user."
      },
      "message_id": {
        "type": "string"
      },
      "channel_id": {
        "description": "The unique identifier for the channel.",
        "format": "uuid",
        "type": "string"
      },
      "guide_id": {
        "description": "The unique identifier for the guide.",
        "format": "uuid",
        "type": "string"
      },
      "guide_key": {
        "description": "The key of the guide.",
        "type": "string"
      },
      "guide_step_ref": {
        "description": "The step reference of the guide.",
        "type": "string"
      },
      "is_final": {
        "description": "Whether the guide is final.",
        "type": "boolean"
      },
      "tenant": {
        "description": "The tenant ID of the guide.",
        "type": "string"
      },
      "unthrottled": {
        "description": "Whether the guide bypasses its guide group's throttle settings. When true, archiving the guide does not open a new throttle window.",
        "type": "boolean"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "user_id",
      "message_id",
      "channel_id",
      "guide_id",
      "guide_key",
      "guide_step_ref"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "markUserGuideAsArchived",
    "method": "PUT",
    "path": "/v1/users/{user_id}/guides/messages/{message_id}/archived",
    "args": {
      "path": [
        "user_id",
        "message_id"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "channel_id",
          "guide_id",
          "guide_key",
          "guide_step_ref",
          "is_final",
          "tenant",
          "unthrottled"
        ]
      }
    }
  }
};

export default tool;
