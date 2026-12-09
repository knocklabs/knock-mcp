// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "run_broadcast",
  "title": "Run a broadcast",
  "description": "Runs the current version of a broadcast for the provided recipient without publishing the broadcast.",
  "toolset": "broadcasts",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "broadcast_key": {
        "type": "string",
        "description": "The key of the broadcast."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "recipient": {
        "additionalProperties": false,
        "description": "The user to run the broadcast for.",
        "properties": {
          "id": {
            "description": "The ID of the user.",
            "type": "string"
          }
        },
        "required": [
          "id"
        ],
        "type": "object"
      },
      "settings": {
        "additionalProperties": false,
        "description": "Settings that control how the broadcast run executes.",
        "properties": {
          "sandbox_mode": {
            "description": "Whether to generate messages without sending them to downstream providers. When omitted, each channel's sandbox mode setting in the environment applies. When false, messages are sent even through channels in sandbox mode.",
            "type": "boolean"
          },
          "skip_delay": {
            "description": "Whether to skip delay steps during the run.",
            "type": "boolean"
          }
        },
        "type": "object"
      },
      "step_id": {
        "description": "The id of a message-sending channel step to run on its own. Prefer `step_ref`, which takes priority when both are set. Guide steps, legacy in-app steps, and unknown ids are rejected.",
        "format": "uuid",
        "type": [
          "string",
          "null"
        ]
      },
      "step_ref": {
        "description": "When set, runs only the message-sending channel step with this `ref`. Takes priority over `step_id`. Guide steps, legacy in-app steps, and unknown refs are rejected.",
        "type": [
          "string",
          "null"
        ]
      },
      "tenant": {
        "description": "The tenant to associate the broadcast run with. Must not contain whitespace.",
        "type": [
          "string",
          "null"
        ]
      }
    },
    "required": [
      "broadcast_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "runBroadcast",
    "method": "PUT",
    "path": "/v1/broadcasts/{broadcast_key}/run",
    "args": {
      "path": [
        "broadcast_key"
      ],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "recipient",
          "settings",
          "step_id",
          "step_ref",
          "tenant"
        ]
      }
    }
  }
};

export default tool;
