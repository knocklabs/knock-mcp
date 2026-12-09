// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Slack channel data.",
  "properties": {
    "connections": {
      "description": "List of Slack channel connections.",
      "items": {
        "description": "A Slack connection, either an access token or an incoming webhook",
        "oneOf": [
          {
            "$ref": "#/$defs/SlackTokenConnection"
          },
          {
            "$ref": "#/$defs/SlackIncomingWebhookConnection"
          }
        ],
        "type": "object"
      },
      "type": "array"
    },
    "token": {
      "description": "A Slack connection token.",
      "properties": {
        "access_token": {
          "description": "A Slack access token.",
          "type": [
            "string",
            "null"
          ]
        }
      },
      "required": [
        "access_token"
      ],
      "type": [
        "object",
        "null"
      ]
    }
  },
  "required": [
    "connections"
  ],
  "type": "object"
};

export default def;
