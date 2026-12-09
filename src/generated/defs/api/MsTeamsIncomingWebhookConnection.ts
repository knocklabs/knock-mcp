// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Microsoft Teams incoming webhook connection.",
  "properties": {
    "incoming_webhook": {
      "description": "Microsoft Teams incoming webhook.",
      "properties": {
        "url": {
          "description": "Microsoft Teams incoming webhook URL.",
          "type": "string"
        }
      },
      "required": [
        "url"
      ],
      "type": "object"
    },
    "knock_tenant_id": {
      "description": "An optional Knock tenant ID (`knock_tenant_id`) that scopes this connection. Distinct from provider-specific tenant IDs. When a workflow is triggered with this tenant, Knock prefers this connection over untagged connections.",
      "type": [
        "string",
        "null"
      ]
    }
  },
  "required": [
    "incoming_webhook"
  ],
  "type": "object"
};

export default def;
