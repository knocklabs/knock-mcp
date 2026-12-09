// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A source event trigger that triggers the workflow when an event is received from an integration source. Read more in the [docs](https://docs.knock.app/integrations/sources/streams).",
  "properties": {
    "event_name": {
      "description": "The name of the event that triggers the workflow.",
      "type": "string"
    },
    "event_type": {
      "description": "The type of event. Currently only 'track' is supported.",
      "enum": [
        "track"
      ],
      "type": "string"
    },
    "integration_source_id": {
      "description": "The ID of the integration source that emits the event. One of `integration_source_id` or `integration_source_key` is required. Ignored when `integration_source_key` is also given and resolves.",
      "format": "uuid",
      "type": "string"
    },
    "integration_source_key": {
      "description": "The key of the integration source that emits the event. One of `integration_source_id` or `integration_source_key` is required. Takes precedence over `integration_source_id` when both are given. Prefer this field, since keys are portable across accounts.",
      "type": "string"
    },
    "trigger_parameters": {
      "$ref": "#/$defs/TriggerParameters"
    },
    "type": {
      "description": "The trigger event type.",
      "enum": [
        "source_event"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "event_name",
    "event_type"
  ],
  "type": "object"
};

export default def;
