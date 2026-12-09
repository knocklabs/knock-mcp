// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A recipient updated event to wait for from the workflow recipient.",
  "properties": {
    "event_key": {
      "description": "Recipient lifecycle event to wait for. Always \"updated\" today.",
      "enum": [
        "updated"
      ],
      "type": "string"
    },
    "event_type": {
      "description": "The type of event to wait for.",
      "enum": [
        "recipient"
      ],
      "type": "string"
    }
  },
  "required": [
    "event_type"
  ],
  "type": "object"
};

export default def;
