// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Microsoft Teams token connection.",
  "properties": {
    "knock_tenant_id": {
      "description": "An optional Knock tenant ID (`knock_tenant_id`) that scopes this connection. Distinct from provider-specific tenant IDs. When a workflow is triggered with this tenant, Knock prefers this connection over untagged connections.",
      "type": [
        "string",
        "null"
      ]
    },
    "ms_teams_channel_id": {
      "description": "Microsoft Teams channel ID.",
      "format": "uuid",
      "type": [
        "string",
        "null"
      ]
    },
    "ms_teams_team_id": {
      "description": "Microsoft Teams team ID.",
      "format": "uuid",
      "type": [
        "string",
        "null"
      ]
    },
    "ms_teams_tenant_id": {
      "description": "Microsoft Teams tenant ID.",
      "format": "uuid",
      "type": [
        "string",
        "null"
      ]
    },
    "ms_teams_user_id": {
      "description": "Microsoft Teams user ID.",
      "format": "uuid",
      "type": [
        "string",
        "null"
      ]
    }
  },
  "type": "object"
};

export default def;
