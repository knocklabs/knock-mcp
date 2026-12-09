// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "reset_user_guide_engagement",
  "title": "Reset guide engagement",
  "description": "Resets the engagement state of a guide for a user, removing the guide's engagement log entry so the next interaction creates a fresh engagement.",
  "toolset": "user_guides",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "user_id": {
        "type": "string",
        "description": "The unique identifier of the user."
      },
      "guide_key": {
        "description": "The key of the guide.",
        "type": "string"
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
      "guide_key"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "resetUserGuideEngagement",
    "method": "PUT",
    "path": "/v1/users/{user_id}/guides/engagements/reset",
    "args": {
      "path": [
        "user_id"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "guide_key",
          "tenant"
        ]
      }
    }
  }
};

export default tool;
