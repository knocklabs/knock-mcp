// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "additionalProperties": true,
  "description": "A set of parameters to set an object with. Does not include the object id or collection.",
  "properties": {
    "channel_data": {
      "$ref": "#/$defs/InlineChannelDataRequest"
    },
    "locale": {
      "description": "The locale of the object. Used for [message localization](https://docs.knock.app/concepts/translations).",
      "type": [
        "string",
        "null"
      ]
    },
    "name": {
      "description": "An optional name for the object.",
      "type": [
        "string",
        "null"
      ]
    },
    "preferences": {
      "$ref": "#/$defs/InlinePreferenceSetRequest"
    },
    "timezone": {
      "description": "The timezone of the object. Must be a valid [tz database time zone string](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones). Used for [recurring schedules](https://docs.knock.app/concepts/schedules#scheduling-workflows-with-recurring-schedules-for-recipients).",
      "type": [
        "string",
        "null"
      ]
    }
  },
  "type": "object"
};

export default def;
