// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "delete_environment",
  "title": "Delete an environment",
  "description": "Deletes an environment you created (`owner` is `user`). Every API key in the environment is revoked first, so any integration still using those keys stops working. A deleted environment can't be restored from the API or the dashboard. Knock-defined environments, such as Development and Production, can't be deleted. To delete a branch, use the delete branch endpoint.",
  "toolset": "commits",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "environment_slug": {
        "type": "string",
        "description": "The slug of the environment."
      }
    },
    "required": [
      "environment_slug"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "deleteEnvironment",
    "method": "DELETE",
    "path": "/v1/environments/{environment_slug}",
    "args": {
      "path": [
        "environment_slug"
      ],
      "query": []
    }
  }
};

export default tool;
