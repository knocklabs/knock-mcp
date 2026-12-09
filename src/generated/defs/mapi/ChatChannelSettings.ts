// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Chat channel settings. Only used as configuration as part of a workflow channel step.",
  "properties": {
    "email_based_user_id_resolution": {
      "description": "Whether to resolve chat provider user IDs using a Knock user's email address. Only relevant for Slack channels for the time being.",
      "type": "boolean"
    },
    "link_tracking": {
      "description": "Whether to track link clicks on chat notifications.",
      "type": "boolean"
    },
    "link_tracking_uses_short_links": {
      "description": "Whether tracked chat links should use compact short URLs instead of long tracked links. Only applied when link tracking is enabled. Not used by WhatsApp, which already uses short links.",
      "type": "boolean"
    }
  },
  "type": "object"
};

export default def;
