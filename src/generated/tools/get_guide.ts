// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_guide",
  "title": "Get a guide",
  "description": "Get a guide by its key.",
  "toolset": "guides",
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
      "guide_key": {
        "type": "string",
        "description": "The key of the guide to retrieve."
      }
    },
    "required": [
      "guide_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getGuide",
    "method": "GET",
    "path": "/v1/guides/{guide_key}",
    "args": {
      "path": [
        "guide_key"
      ],
      "query": [
        "environment",
        "branch"
      ]
    }
  }
};

export default tool;
