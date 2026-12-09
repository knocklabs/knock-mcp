// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "activate_guide",
  "title": "Activate a guide",
  "description": "Activates (or deactivates) a guide in a given environment. You can either set the active status immediately or schedule it.\n\nNote: This immediately enables or disables a guide in a given environment without needing to go through environment promotion.",
  "toolset": "guides",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "guide_key": {
        "type": "string",
        "description": "The key of the guide."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "status": {
        "description": "Whether to activate or deactivate the guide.",
        "type": "boolean"
      },
      "from": {
        "description": "When to activate the guide. If provided, the guide will be scheduled to activate at this time. Must be in ISO 8601 UTC format.",
        "format": "date-time",
        "type": "string"
      },
      "until": {
        "description": "When to deactivate the guide. If provided, the guide will be scheduled to deactivate at this time. Must be in ISO 8601 UTC format.",
        "format": "date-time",
        "type": "string"
      }
    },
    "required": [
      "guide_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "activateGuide",
    "method": "PUT",
    "path": "/v1/guides/{guide_key}/activate",
    "args": {
      "path": [
        "guide_key"
      ],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "status",
          "from",
          "until"
        ]
      }
    }
  }
};

export default tool;
