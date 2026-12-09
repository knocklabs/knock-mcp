// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A Slack connection token.",
  "properties": {
    "access_token": {
      "description": "A Slack access token.",
      "type": [
        "string",
        "null"
      ]
    },
    "channel_id": {
      "description": "A Slack channel ID from the Slack provider.",
      "type": [
        "string",
        "null"
      ]
    },
    "channel_name": {
      "description": "Slack channel name.",
      "type": [
        "string",
        "null"
      ]
    },
    "knock_tenant_id": {
      "description": "An optional Knock tenant ID (`knock_tenant_id`) that scopes this connection. Distinct from provider-specific tenant IDs. When a workflow is triggered with this tenant, Knock prefers this connection over untagged connections.",
      "type": [
        "string",
        "null"
      ]
    },
    "user_id": {
      "description": "A Slack user ID from the Slack provider.",
      "type": [
        "string",
        "null"
      ]
    }
  },
  "type": "object"
};

export default def;
