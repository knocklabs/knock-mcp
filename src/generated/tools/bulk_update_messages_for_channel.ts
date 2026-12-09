// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "bulk_update_messages_for_channel",
  "title": "Bulk update message statuses for channel",
  "description": "Bulk update the status of messages for a specific channel. The channel is specified by the `channel_id` parameter. The action to perform is specified by the `action` parameter, where the action is a status change action (e.g. `archive`, `unarchive`).",
  "toolset": "messages",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "channel_id": {
        "format": "uuid",
        "type": "string",
        "description": "The ID of the channel to update messages for."
      },
      "action": {
        "enum": [
          "seen",
          "unseen",
          "read",
          "unread",
          "archived",
          "unarchived",
          "interacted",
          "archive",
          "unarchive",
          "delete"
        ],
        "type": "string",
        "description": "The target status to be applied to the messages."
      },
      "archived": {
        "description": "Limits the results to messages with the given archived status.",
        "enum": [
          "exclude",
          "include",
          "only"
        ],
        "type": "string"
      },
      "delivery_status": {
        "description": "Limits the results to messages with the given delivery status.",
        "enum": [
          "queued",
          "sent",
          "delivered",
          "delivery_attempted",
          "undelivered",
          "not_sent",
          "bounced"
        ],
        "type": "string"
      },
      "engagement_status": {
        "description": "Limits the results to messages with the given engagement status.",
        "enum": [
          "seen",
          "unseen",
          "read",
          "unread",
          "archived",
          "unarchived",
          "link_clicked",
          "interacted"
        ],
        "type": "string"
      },
      "has_tenant": {
        "description": "Limits the results to messages that have a tenant or not.",
        "type": "boolean"
      },
      "newer_than": {
        "description": "Limits the results to messages inserted after the given date.",
        "format": "date-time",
        "type": "string"
      },
      "older_than": {
        "description": "Limits the results to messages inserted before the given date.",
        "format": "date-time",
        "type": "string"
      },
      "recipient_ids": {
        "description": "Limits the results to messages with the given recipient IDs.",
        "items": {
          "type": "string"
        },
        "type": "array"
      },
      "tenants": {
        "description": "Limits the results to messages with the given tenant IDs.",
        "items": {
          "type": "string"
        },
        "type": "array"
      },
      "trigger_data": {
        "description": "Limits the results to only messages that were generated with the given data. See [trigger data filtering](https://docs.knock.app/api-reference/overview/trigger-data-filtering) for more information.",
        "type": "string"
      },
      "workflows": {
        "description": "Limits the results to messages with the given workflow keys.",
        "items": {
          "type": "string"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "channel_id",
      "action"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "bulkUpdateMessagesForChannel",
    "method": "POST",
    "path": "/v1/channels/{channel_id}/messages/bulk/{action}",
    "args": {
      "path": [
        "channel_id",
        "action"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "archived",
          "delivery_status",
          "engagement_status",
          "has_tenant",
          "newer_than",
          "older_than",
          "recipient_ids",
          "tenants",
          "trigger_data",
          "workflows"
        ]
      }
    }
  }
};

export default tool;
