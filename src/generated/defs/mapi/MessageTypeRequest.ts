// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A request to create a message type.",
  "properties": {
    "description": {
      "description": "An arbitrary string attached to a message type object. Useful for adding notes about the message type for internal purposes. Maximum of 280 characters allowed.",
      "type": [
        "string",
        "null"
      ]
    },
    "icon_name": {
      "description": "The icon name of the message type.",
      "type": "string"
    },
    "name": {
      "description": "A name for the message type. Must be at maximum 255 characters in length.",
      "type": "string"
    },
    "preview": {
      "description": "An HTML/liquid template for the message type preview.",
      "type": "string"
    },
    "semver": {
      "description": "The semantic version of the message type.",
      "type": "string"
    },
    "variants": {
      "description": "The variants of the message type.",
      "items": {
        "$ref": "#/$defs/MessageTypeVariant"
      },
      "type": "array"
    }
  },
  "required": [
    "name",
    "description",
    "preview"
  ],
  "type": "object"
};

export default def;
