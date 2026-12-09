// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_guide_groups",
  "title": "List guide groups",
  "description": "Returns the guide groups in a given environment. Each environment has one group, with the key `default`.",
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
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "listGuideGroups",
    "method": "GET",
    "path": "/v1/guide_groups",
    "args": {
      "path": [],
      "query": [
        "environment",
        "branch"
      ]
    }
  }
};

export default tool;
