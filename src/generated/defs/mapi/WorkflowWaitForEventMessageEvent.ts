// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A message event to wait for from a message source.",
  "properties": {
    "event_key": {
      "description": "The message lifecycle event to wait for.",
      "enum": [
        "created",
        "queued",
        "sent",
        "not_sent",
        "delivered",
        "delivery_attempted",
        "undelivered",
        "bounced",
        "complaint",
        "read",
        "unread",
        "seen",
        "unseen",
        "archived",
        "unarchived",
        "interacted",
        "link_clicked"
      ],
      "type": "string"
    },
    "event_type": {
      "description": "The type of event to wait for.",
      "enum": [
        "message"
      ],
      "type": "string"
    },
    "source_key": {
      "description": "The key of the message source to scope the wait to.",
      "type": "string"
    },
    "source_type": {
      "description": "The type of message source to scope the wait to.",
      "enum": [
        "workflow",
        "broadcast",
        "guide"
      ],
      "type": "string"
    }
  },
  "required": [
    "event_type",
    "event_key",
    "source_type",
    "source_key"
  ],
  "type": "object"
};

export default def;
