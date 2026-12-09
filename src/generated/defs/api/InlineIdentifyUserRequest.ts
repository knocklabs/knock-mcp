// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "additionalProperties": true,
  "description": "A set of parameters to inline-identify a user with. Inline identifying the user will ensure that the user is available before the request is executed in Knock. It will perform an upsert for the user you're supplying, replacing any properties specified.",
  "properties": {
    "avatar": {
      "description": "A URL for the avatar of the user.",
      "type": [
        "string",
        "null"
      ]
    },
    "channel_data": {
      "description": "Channel-specific information that's needed to deliver a notification to an end provider.",
      "anyOf": [
        {
          "allOf": [
            {
              "$ref": "#/$defs/InlineChannelDataRequest"
            }
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "created_at": {
      "description": "The creation date of the user from your system.",
      "format": "date-time",
      "type": [
        "string",
        "null"
      ]
    },
    "email": {
      "description": "The primary email address for the user.",
      "type": [
        "string",
        "null"
      ]
    },
    "id": {
      "description": "The unique identifier of the user.",
      "type": "string"
    },
    "locale": {
      "description": "The locale of the user. Used for [message localization](https://docs.knock.app/concepts/translations).",
      "type": [
        "string",
        "null"
      ]
    },
    "name": {
      "description": "Display name of the user.",
      "type": [
        "string",
        "null"
      ]
    },
    "phone_number": {
      "description": "The [E.164](https://www.twilio.com/docs/glossary/what-e164) phone number of the user (required for SMS channels).",
      "type": [
        "string",
        "null"
      ]
    },
    "preferences": {
      "description": "A set of preferences for the user.",
      "anyOf": [
        {
          "allOf": [
            {
              "$ref": "#/$defs/InlinePreferenceSetRequest"
            }
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "timezone": {
      "description": "The timezone of the user. Must be a valid [tz database time zone string](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones). Used for [recurring schedules](https://docs.knock.app/concepts/schedules#scheduling-workflows-with-recurring-schedules-for-recipients).",
      "type": [
        "string",
        "null"
      ]
    }
  },
  "required": [
    "id"
  ],
  "type": "object"
};

export default def;
