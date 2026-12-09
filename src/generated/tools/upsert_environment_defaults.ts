// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_environment_defaults",
  "title": "Upsert environment defaults",
  "description": "Creates or replaces the default settings for an environment. The change applies to the environment immediately, including production. It is not committed or promoted, and concurrent writes are last-write-wins. The `preference_set` replaces any existing set in full, and `null` clears it.",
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
        "description": "The slug of the environment to read or update the defaults for."
      },
      "preference_set": {
        "$ref": "#/$defs/EnvironmentDefaultsPreferenceSet"
      }
    },
    "required": [
      "environment_slug",
      "preference_set"
    ],
    "$defs": {
      "EnvironmentDefaultsPreferenceSet": {
        "description": "A preference set applied to every recipient in the environment unless the recipient overrides it. The `__persistence_strategy__` and `__strategy__` keys are not supported, because defaults are always replaced in full.",
        "properties": {
          "categories": {
            "description": "A map of category key to a boolean or an object containing `channel_types`, `channels`, and `conditions`.",
            "type": "object"
          },
          "channel_types": {
            "description": "A map of channel type to a boolean or an object containing `conditions`. Valid channel types are `email`, `sms`, `push`, `chat`, `in_app_feed`, and `http`.",
            "type": "object"
          },
          "channels": {
            "description": "A map of channel ID to a boolean or an object containing `conditions`.",
            "type": "object"
          },
          "commercial_subscribed": {
            "description": "Whether the recipient is subscribed to commercial messages, as a boolean or a settings object.",
            "oneOf": [
              {
                "type": "boolean"
              },
              {
                "type": "object"
              }
            ]
          },
          "workflows": {
            "description": "A map of workflow key to a boolean or an object containing `channel_types`, `channels`, and `conditions`.",
            "type": "object"
          }
        },
        "type": [
          "object",
          "null"
        ]
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "upsertEnvironmentDefaults",
    "method": "PUT",
    "path": "/v1/environments/{environment_slug}/defaults",
    "args": {
      "path": [
        "environment_slug"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "preference_set"
        ]
      }
    }
  }
};

export default tool;
