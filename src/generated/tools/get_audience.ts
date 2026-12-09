// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_audience",
  "title": "Get an audience",
  "description": "Retrieve an audience by its key in a given environment.",
  "toolset": "audiences",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "audience_key": {
        "type": "string",
        "description": "The key of the audience to retrieve."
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
      "audience_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getAudience",
    "method": "GET",
    "path": "/v1/audiences/{audience_key}",
    "args": {
      "path": [
        "audience_key"
      ],
      "query": [
        "environment",
        "branch"
      ]
    }
  }
};

export default tool;
