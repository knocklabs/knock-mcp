// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Email channel settings. Only used as configuration as part of a workflow channel step.",
  "properties": {
    "bcc_address": {
      "description": "The BCC address on email notifications. Supports liquid.",
      "type": [
        "string",
        "null"
      ]
    },
    "cc_address": {
      "description": "The CC address on email notifications. Supports liquid.",
      "type": [
        "string",
        "null"
      ]
    },
    "from_address": {
      "description": "The email address from which this channel will send. Supports liquid.",
      "type": [
        "string",
        "null"
      ]
    },
    "from_name": {
      "description": "The name from which this channel will send. Supports liquid.",
      "type": [
        "string",
        "null"
      ]
    },
    "json_overrides": {
      "description": "A JSON template for any custom overrides to merge into the API payload that is sent to the email provider. Supports liquid.",
      "type": [
        "string",
        "null"
      ]
    },
    "link_tracking": {
      "description": "Whether to track link clicks on email notifications.",
      "type": "boolean"
    },
    "open_tracking": {
      "description": "Whether to track opens on email notifications.",
      "type": "boolean"
    },
    "reply_to_address": {
      "description": "The Reply-to address on email notifications. Supports liquid.",
      "type": [
        "string",
        "null"
      ]
    },
    "to_address": {
      "description": "The email address to which this channel will send. Defaults to `recipient.email`. Supports liquid.",
      "type": "string"
    }
  },
  "type": "object"
};

export default def;
