// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_email_layout",
  "title": "Get email layout",
  "description": "Retrieve an email layout by its key, in a given environment.",
  "toolset": "templates",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "email_layout_key": {
        "type": "string",
        "description": "The key of the email layout to show."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      }
    },
    "required": [
      "email_layout_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getEmailLayout",
    "method": "GET",
    "path": "/v1/email_layouts/{email_layout_key}",
    "args": {
      "path": [
        "email_layout_key"
      ],
      "query": [
        "environment",
        "branch"
      ]
    }
  }
};

export default tool;
