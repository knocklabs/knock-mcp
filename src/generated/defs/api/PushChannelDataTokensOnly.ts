// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Push channel data.",
  "properties": {
    "tokens": {
      "description": "A list of push channel tokens.",
      "items": {
        "description": "The device token to send the push notification to.",
        "type": "string"
      },
      "type": "array"
    }
  },
  "required": [
    "tokens"
  ],
  "type": "object"
};

export default def;
