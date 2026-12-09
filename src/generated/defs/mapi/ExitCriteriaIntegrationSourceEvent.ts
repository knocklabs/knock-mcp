// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An integration source event that exits the run.",
  "properties": {
    "event_key": {
      "description": "The name of the event.",
      "type": "string"
    },
    "event_type": {
      "description": "The type of event.",
      "enum": [
        "integration_source"
      ],
      "type": "string"
    },
    "integration_source_key": {
      "description": "The key of the integration source that emits the event.",
      "type": "string"
    },
    "recipient_path": {
      "description": "JSON path into the source event that yields the recipient user ID, for example, body.userId. For legacy sources, use the field name without prefixing body.",
      "type": "string"
    }
  },
  "required": [
    "event_type",
    "integration_source_key",
    "event_key",
    "recipient_path"
  ],
  "type": "object"
};

export default def;
