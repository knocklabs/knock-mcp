// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "mark_user_guide_as_interacted",
  "title": "Mark guide as interacted",
  "description": "Records that a user has interacted with a guide, triggering any associated interacted events.",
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
      "metadata": {
        "additionalProperties": true,
        "description": "Metadata about the interaction.",
        "type": "object"
      },
      "tenant": {
        "description": "The tenant ID of the guide.",
        "type": "string"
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
    "operationId": "markUserGuideAsInteracted",
    "method": "PUT",
    "path": "/v1/users/{user_id}/guides/messages/{message_id}/interacted",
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
          "metadata",
          "tenant"
        ]
      }
    }
  }
};

export default tool;
