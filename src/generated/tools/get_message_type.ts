// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_message_type",
  "title": "Get message type",
  "description": "Retrieve a message type by its key. When the environment is omitted, the account default is used. Root environments share the Development catalog.",
  "toolset": "guides",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "message_type_key": {
        "type": "string",
        "description": "The key of the message type to retrieve."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      }
    },
    "required": [
      "message_type_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "getMessageType",
    "method": "GET",
    "path": "/v1/message_types/{message_type_key}",
    "args": {
      "path": [
        "message_type_key"
      ],
      "query": [
        "environment",
        "branch"
      ]
    }
  }
};

export default tool;
