// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Discord channel data.",
  "properties": {
    "connections": {
      "description": "List of Discord channel connections.",
      "items": {
        "description": "Discord channel connection, either a channel connection or an incoming webhook connection.",
        "oneOf": [
          {
            "$ref": "#/$defs/DiscordChannelConnection"
          },
          {
            "$ref": "#/$defs/DiscordIncomingWebhookConnection"
          }
        ],
        "type": "object"
      },
      "type": "array"
    }
  },
  "required": [
    "connections"
  ],
  "type": "object"
};

export default def;
