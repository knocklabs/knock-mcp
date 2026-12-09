// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A workflow lifecycle event to wait for from a child workflow run for the same recipient.",
  "properties": {
    "event_key": {
      "description": "The workflow lifecycle event to wait for.",
      "enum": [
        "started",
        "completed"
      ],
      "type": "string"
    },
    "event_type": {
      "description": "The type of event to wait for.",
      "enum": [
        "workflow"
      ],
      "type": "string"
    },
    "source_key": {
      "description": "The key of the workflow whose lifecycle event should match this wait.",
      "type": "string"
    }
  },
  "required": [
    "event_type",
    "event_key",
    "source_key"
  ],
  "type": "object"
};

export default def;
