// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A push notification template.",
  "properties": {
    "settings": {
      "description": "The [settings](https://docs.knock.app/integrations/sms/settings-and-overrides) for the push template.",
      "properties": {
        "delivery_type": {
          "description": "The delivery type of the push notification. Set as silent to send a data-only notification. When set to `silent`, no body will be sent.",
          "enum": [
            "silent",
            "content"
          ],
          "type": "string"
        },
        "payload_overrides": {
          "description": "A JSON object that overrides the payload sent to the push provider.",
          "type": "string"
        }
      },
      "required": [
        "delivery_type"
      ],
      "type": "object"
    },
    "text_body": {
      "description": "The body of the push notification.",
      "type": "string"
    },
    "title": {
      "description": "The title of the push notification.",
      "type": "string"
    }
  },
  "required": [
    "title",
    "text_body",
    "settings"
  ],
  "type": "object"
};

export default def;
