// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An SMS template.",
  "properties": {
    "settings": {
      "anyOf": [
        {
          "description": "The [settings](https://docs.knock.app/integrations/sms/settings-and-overrides) for the SMS template.",
          "properties": {
            "payload_overrides": {
              "description": "A JSON object that overrides the payload sent to the SMS provider.",
              "type": [
                "string",
                "null"
              ]
            },
            "to_number": {
              "description": "An override for the phone number to send the SMS to. When not set, defaults to `recipient.phone_number`.",
              "type": [
                "string",
                "null"
              ]
            }
          },
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "description": "The settings for the SMS template. Can be omitted.",
      "type": "object"
    },
    "text_body": {
      "description": "The message of the SMS.",
      "type": "string"
    }
  },
  "required": [
    "text_body"
  ],
  "type": "object"
};

export default def;
