// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_environment",
  "title": "Get an environment",
  "description": "Returns a single environment by the `environment_slug`.",
  "toolset": "commits",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "environment_slug": {
        "type": "string",
        "description": "The slug of the environment to retrieve."
      }
    },
    "required": [
      "environment_slug"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getEnvironment",
    "method": "GET",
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
