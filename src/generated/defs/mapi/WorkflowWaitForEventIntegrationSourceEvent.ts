// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An integration source event to wait for.",
  "properties": {
    "event_key": {
      "description": "The name of the event to wait for.",
      "type": "string"
    },
    "event_type": {
      "description": "The type of event to wait for.",
      "enum": [
        "integration_source"
      ],
      "type": "string"
    },
    "integration_source_key": {
      "description": "The key of the integration source that emits the event to wait for.",
      "type": "string"
    },
    "recipient_path": {
      "description": "JSON path into the source event that yields the recipient user ID, for example, body.userId. For legacy sources, use the field name without prefixing body. When omitted, a default will be automatically set.",
      "type": [
        "string",
        "null"
      ]
    }
  },
  "required": [
    "event_type",
    "integration_source_key",
    "event_key"
  ],
  "type": "object"
};

export default def;
