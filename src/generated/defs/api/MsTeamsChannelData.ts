// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Microsoft Teams channel data.",
  "properties": {
    "connections": {
      "description": "List of Microsoft Teams connections.",
      "items": {
        "oneOf": [
          {
            "$ref": "#/$defs/MsTeamsTokenConnection"
          },
          {
            "$ref": "#/$defs/MsTeamsIncomingWebhookConnection"
          }
        ],
        "type": "object"
      },
      "type": "array"
    },
    "ms_teams_tenant_id": {
      "description": "Microsoft Teams tenant ID.",
      "format": "uuid",
      "type": [
        "string",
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
