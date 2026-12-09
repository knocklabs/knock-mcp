// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "discard_guide_changes",
  "title": "Discard a guide's uncommitted changes",
  "description": "Discards the uncommitted changes to a guide in a given environment, returning it to its last\ncommitted version. Other environments aren't changed.\n\nReturns the guide unchanged when it has no uncommitted changes. Returns a 422 when the guide\nhas never been committed, or can't be changed in the environment.",
  "toolset": "guides",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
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
        "description": "The key of the guide."
      }
    },
    "required": [
      "guide_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "discardGuideChanges",
    "method": "PUT",
    "path": "/v1/guides/{guide_key}/discard",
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
