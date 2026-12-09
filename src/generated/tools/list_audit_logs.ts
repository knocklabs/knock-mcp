// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_audit_logs",
  "title": "List audit logs",
  "description": "Returns a paginated list of audit log entries for the current account, across every environment and branch, including account-level entries that have no environment. Entries are ordered from most recent first.\n\nThe list includes user-visible changes and environment merges. Commits are returned by the commits endpoint. Entries outside the account's data retention window are omitted.",
  "toolset": "account",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the list is account-wide and does not use the account's default environment. When set, limits entries to that environment or branch and omits account-level entries.\n"
      },
      "action": {
        "oneOf": [
          {
            "type": "string"
          },
          {
            "items": {
              "type": "string"
            },
            "type": "array"
          }
        ],
        "description": "Filter by action. Accepts one action or an array of actions, matched exactly."
      },
      "actor_id": {
        "oneOf": [
          {
            "format": "uuid",
            "type": "string"
          },
          {
            "items": {
              "format": "uuid",
              "type": "string"
            },
            "type": "array"
          }
        ],
        "description": "Filter by the id of the user who performed the action. Accepts one id or an array of ids."
      },
      "resource_type": {
        "oneOf": [
          {
            "enum": [
              "account",
              "account_user",
              "api_key",
              "asset",
              "audience",
              "broadcast",
              "channel",
              "channel_group",
              "email_layout",
              "environment",
              "environment_defaults",
              "event_action_mapping",
              "external_audience",
              "goal",
              "guide",
              "guide_group",
              "invite",
              "member",
              "message_type",
              "object",
              "partial",
              "permission_group",
              "preference_category",
              "preference_center",
              "preference_center_domain",
              "reusable_request",
              "service_token",
              "signing_key",
              "source",
              "subscription",
              "tag",
              "translation",
              "user",
              "variable",
              "view",
              "webhook",
              "workflow"
            ],
            "type": "string"
          },
          {
            "items": {
              "enum": [
                "account",
                "account_user",
                "api_key",
                "asset",
                "audience",
                "broadcast",
                "channel",
                "channel_group",
                "email_layout",
                "environment",
                "environment_defaults",
                "event_action_mapping",
                "external_audience",
                "goal",
                "guide",
                "guide_group",
                "invite",
                "member",
                "message_type",
                "object",
                "partial",
                "permission_group",
                "preference_category",
                "preference_center",
                "preference_center_domain",
                "reusable_request",
                "service_token",
                "signing_key",
                "source",
                "subscription",
                "tag",
                "translation",
                "user",
                "variable",
                "view",
                "webhook",
                "workflow"
              ],
              "type": "string"
            },
            "type": "array"
          }
        ],
        "description": "Filter by resource type. Accepts one type or an array of types. `channel` includes channel environment settings, and `source` includes source environment settings."
      },
      "since": {
        "format": "date-time",
        "type": "string",
        "description": "Only return entries inserted at or after this RFC 3339 timestamp."
      },
      "until": {
        "format": "date-time",
        "type": "string",
        "description": "Only return entries inserted at or before this RFC 3339 timestamp."
      },
      "after": {
        "type": "string",
        "description": "The cursor to fetch entries after."
      },
      "before": {
        "type": "string",
        "description": "The cursor to fetch entries before."
      },
      "limit": {
        "type": "integer",
        "description": "The number of entries to fetch per-page."
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "listAuditLogs",
    "method": "GET",
    "path": "/v1/audit_logs",
    "args": {
      "path": [],
      "query": [
        "environment",
        "action",
        "actor_id",
        "resource_type",
        "since",
        "until",
        "after",
        "before",
        "limit"
      ]
    }
  }
};

export default tool;
