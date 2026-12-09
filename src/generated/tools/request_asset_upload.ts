// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "request_asset_upload",
  "title": "Request an asset upload",
  "description": "Returns a time-limited URL for uploading an asset file. PUT the file bytes to upload_url with Content-Type and Content-Length from this response, then create the asset with the returned key. This request does not store an asset. Assets are account-wide and do not require an environment parameter.",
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
      "content_length": {
        "description": "The file size in bytes. Maximum is 5 MB. The upload URL is signed for this length.",
        "maximum": 5000000,
        "minimum": 1,
        "type": "integer"
      },
      "filename": {
        "description": "The display name to echo back. The upload request does not store it. Send it again when creating the asset.",
        "type": [
          "string",
          "null"
        ]
      },
      "mime_type": {
        "description": "The MIME type of the file. One of image/jpeg, image/png, or image/gif.",
        "type": "string"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "requestAssetUpload",
    "method": "POST",
    "path": "/v1/assets/uploads",
    "args": {
      "path": [],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "content_length",
          "filename",
          "mime_type"
        ]
      }
    }
  }
};

export default tool;
