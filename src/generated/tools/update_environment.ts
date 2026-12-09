// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "update_environment",
  "title": "Update an environment",
  "description": "Updates an environment. Omitted fields are left unchanged, and at least one field is required. What can change depends on the environment's `owner`. Environments you create (`user`) can change `name`, `label_color` and `hide_pii_data`. Renaming one also changes its slug, and the response holds the new slug. Later requests must use the new slug, and permission groups that reference the environment are updated to match. Production can change its `name`, but its slug stays `production`. Other Knock-defined environments, such as Development, can only change `label_color` and `hide_pii_data`. Sending them a `name` other than their current one returns an error.",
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
      },
      "hide_pii_data": {
        "description": "Whether to hide PII data in the dashboard for the environment. Read more in the [data obfuscation docs](https://docs.knock.app/manage-your-account/data-obfuscation).",
        "type": "boolean"
      },
      "label_color": {
        "description": "A 3- or 6-digit hex color code for the environment label in the dashboard.",
        "type": "string"
      },
      "name": {
        "description": "A new name for the environment. Renaming an environment you created also changes its slug. Production keeps its slug. Other Knock-defined environments can't be renamed, and a name other than their current one returns an error.",
        "maxLength": 255,
        "type": "string"
      }
    },
    "required": [
      "environment_slug"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "updateEnvironment",
    "method": "PUT",
    "path": "/v1/environments/{environment_slug}",
    "args": {
      "path": [
        "environment_slug"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "hide_pii_data",
          "label_color",
          "name"
        ]
      }
    }
  }
};

export default tool;
