// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A time window for a delay step. Describes a single day and when the delay can resume on it.",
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
      "description": "The time the window opens. When blank, the window is open all day.",
      "type": [
        "string",
        "null"
      ]
    },
    "type": {
      "description": "Whether the delay can resume on this day. A `closed` day does not support `from` and `until`.",
      "enum": [
        "open",
        "closed"
      ],
      "type": "string"
    },
    "until": {
      "description": "The time the window closes. When blank, the window is open until the end of the day.",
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
