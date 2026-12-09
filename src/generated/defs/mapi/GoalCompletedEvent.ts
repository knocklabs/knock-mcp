// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "The workflow's attached goal completed.",
  "properties": {
    "event_type": {
      "description": "The type of event.",
      "enum": [
        "goal_completed"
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
