// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "create_environment",
  "title": "Create an environment",
  "description": "Creates an environment. The slug is derived from the `name`. Without `preceding_environment`, the environment is placed just before Production. Creating an environment also creates its public and secret API keys and copies the project's variables, channel and source settings, and preference center into it. Everything committed in the preceding environment is then promoted into it asynchronously, so its content may not be available as soon as this request returns. Requires environments to be enabled on the account.",
  "toolset": "commits",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "hide_pii_data": {
        "default": false,
        "description": "Whether to hide PII data in the dashboard for the environment. Read more in the [data obfuscation docs](https://docs.knock.app/manage-your-account/data-obfuscation).",
        "type": "boolean"
      },
      "label_color": {
        "description": "A 3- or 6-digit hex color code for the environment label in the dashboard. A color is picked at random when omitted.",
        "type": [
          "string",
          "null"
        ]
      },
      "name": {
        "description": "A human-readable name for the environment. The environment's slug is derived from it and must be unique in the project.",
        "maxLength": 255,
        "type": "string"
      },
      "preceding_environment": {
        "description": "The slug of the environment the new environment comes directly after. Cannot be the last environment (Production). Defaults to the environment just before Production.",
        "type": [
          "string",
          "null"
        ]
      }
    },
    "required": [
      "name"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "createEnvironment",
    "method": "POST",
    "path": "/v1/environments",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "hide_pii_data",
          "label_color",
          "name",
          "preceding_environment"
        ]
      }
    }
  }
};

export default tool;
