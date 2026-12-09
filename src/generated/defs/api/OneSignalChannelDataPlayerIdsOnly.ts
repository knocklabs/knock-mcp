// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "OneSignal channel data.",
  "properties": {
    "player_ids": {
      "description": "A list of OneSignal player IDs.",
      "items": {
        "description": "OneSignal player ID.",
        "format": "uuid",
        "type": "string"
      },
      "type": "array"
    }
  },
  "required": [
    "player_ids"
  ],
  "type": "object"
};

export default def;
