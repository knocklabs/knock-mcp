// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "archive_asset",
  "title": "Archive an asset",
  "description": "Archives a library or template image asset by id. The stored file remains at its URL. Other asset types, unknown ids, and already archived assets are not found. Assets are account-wide and do not require an environment parameter.",
  "toolset": "templates",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "asset_id": {
        "format": "uuid",
        "type": "string",
        "description": "The id of the asset to archive."
      }
    },
    "required": [
      "asset_id"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "archiveAsset",
    "method": "DELETE",
    "path": "/v1/assets/{asset_id}",
    "args": {
      "path": [
        "asset_id"
      ],
      "query": []
    }
  }
};

export default tool;
