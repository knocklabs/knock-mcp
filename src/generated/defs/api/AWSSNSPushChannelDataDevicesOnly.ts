// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "AWS SNS push channel data.",
  "properties": {
    "devices": {
      "description": "A list of devices. Each device contains a target_arn, and optionally a locale and timezone.",
      "items": {
        "properties": {
          "locale": {
            "description": "The locale of the object. Used for [message localization](https://docs.knock.app/concepts/translations).",
            "type": [
              "string",
              "null"
            ]
          },
          "target_arn": {
            "description": "The ARN of a platform endpoint associated with a platform application and a device token. See [Setting up an Amazon SNS platform endpoint for mobile notifications](https://docs.aws.amazon.com/sns/latest/dg/mobile-platform-endpoint.html).",
            "type": "string"
          },
          "timezone": {
            "description": "The timezone of the object. Must be a valid [tz database time zone string](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones). Used for [recurring schedules](https://docs.knock.app/concepts/schedules#scheduling-workflows-with-recurring-schedules-for-recipients).",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "target_arn"
        ],
        "type": "object"
      },
      "type": "array"
    }
  },
  "required": [
    "devices"
  ],
  "type": "object"
};

export default def;
