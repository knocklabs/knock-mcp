// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "create_asset",
  "title": "Create an asset",
  "description": "Records a library asset after the file has been uploaded to the key from an upload request. The asset is always a library asset. Assets are account-wide and do not require an environment parameter.",
  "toolset": "templates",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": false,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "filename": {
        "description": "The display name for this asset.",
        "type": "string"
      },
      "key": {
        "description": "The storage key from the upload request. The file must already be uploaded.",
        "type": "string"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "createAsset",
    "method": "POST",
    "path": "/v1/assets",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "filename",
          "key"
        ]
      }
    }
  }
};

export default tool;
