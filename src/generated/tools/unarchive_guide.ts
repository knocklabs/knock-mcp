// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "unarchive_guide",
  "title": "Unarchive a guide",
  "description": "Unarchives the newest archive of a guide by key, with every copy archived alongside it in\nother environments. Each restored copy comes back inactive.\n\nReturns a 404 when the key isn't archived, including when an earlier or concurrent request\nalready restored it. Returns a 422 with the code `key_in_use` when a live guide uses the\nkey.",
  "toolset": "guides",
  "annotations": {
    "readOnlyHint": false,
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
      "guide_key": {
        "type": "string",
        "description": "The key of the guide to unarchive."
      }
    },
    "required": [
      "guide_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "unarchiveGuide",
    "method": "PUT",
    "path": "/v1/guides/{guide_key}/unarchive",
    "args": {
      "path": [
        "guide_key"
      ],
      "query": [
        "environment"
      ]
    }
  }
};

export default tool;
