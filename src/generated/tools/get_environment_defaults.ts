// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_environment_defaults",
  "title": "Get environment defaults",
  "description": "Returns the default settings for an environment. When no defaults have been set, `preference_set` and both timestamps are `null`.",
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
        "description": "The slug of the environment to read or update the defaults for."
      }
    },
    "required": [
      "environment_slug"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getEnvironmentDefaults",
    "method": "GET",
    "path": "/v1/environments/{environment_slug}/defaults",
    "args": {
      "path": [
        "environment_slug"
      ],
      "query": []
    }
  }
};

export default tool;
