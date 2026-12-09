// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_guide_group",
  "title": "Get a guide group",
  "description": "Returns a guide group by its key. The display sequence lists every guide in the environment\nthat isn't archived. Returns a 404 for any key other than `default`.",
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
      "guide_group_key": {
        "type": "string",
        "description": "The key of the guide group. Only `default` exists."
      }
    },
    "required": [
      "guide_group_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getGuideGroup",
    "method": "GET",
    "path": "/v1/guide_groups/{guide_group_key}",
    "args": {
      "path": [
        "guide_group_key"
      ],
      "query": [
        "environment",
        "branch"
      ]
    }
  }
};

export default tool;
