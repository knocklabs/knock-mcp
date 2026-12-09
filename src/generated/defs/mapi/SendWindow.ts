// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A send window time for a notification. Describes a single day.",
  "properties": {
    "day": {
      "description": "The day of the week.",
      "enum": [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday"
      ],
      "type": "string"
    },
    "from": {
      "description": "The start time of the send window.",
      "type": [
        "string",
        "null"
      ]
    },
    "type": {
      "description": "The type of send window.",
      "enum": [
        "send",
        "do_not_send"
      ],
      "type": "string"
    },
    "until": {
      "description": "The end time of the send window.",
      "type": [
        "string",
        "null"
      ]
    }
  },
  "required": [
    "day",
    "type"
  ],
  "type": "object"
};

export default def;
