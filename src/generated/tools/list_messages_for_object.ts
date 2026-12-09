// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_messages_for_object",
  "title": "List messages",
  "description": "Returns a paginated list of messages for a specific object in the given collection. Allows filtering by message status and provides various sorting options.",
  "toolset": "messages",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "after": {
        "type": "string",
        "description": "The cursor to fetch entries after."
      },
      "before": {
        "type": "string",
        "description": "The cursor to fetch entries before."
      },
      "page_size": {
        "type": "integer",
        "description": "The number of items per page (defaults to 50)."
      },
      "tenant": {
        "type": "string",
        "description": "Limits the results to items with the corresponding tenant."
      },
      "channel_id": {
        "type": "string",
        "description": "Limits the results to items with the corresponding channel ID."
      },
      "status": {
        "items": {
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
        "type": "array",
        "description": "Limits the results to messages with the given delivery status."
      },
      "engagement_status": {
        "items": {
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
        "type": "array",
        "description": "Limits the results to messages with the given engagement status."
      },
      "message_ids": {
        "items": {
          "type": "string"
        },
        "type": "array",
        "description": "Limits the results to only the message IDs given (max 50). Note: when using this option, the results will be subject to any other filters applied to the query."
      },
      "workflow_categories": {
        "items": {
          "type": "string"
        },
        "type": "array",
        "description": "Limits the results to messages related to any of the provided categories."
      },
      "source": {
        "type": "string",
        "description": "Limits the results to messages triggered by the given workflow key."
      },
      "workflow_run_id": {
        "format": "uuid",
        "type": "string",
        "description": "Limits the results to messages associated with the top-level workflow run ID returned by the workflow trigger request."
      },
      "workflow_recipient_run_id": {
        "format": "uuid",
        "type": "string",
        "description": "Limits the results to messages for a specific recipient's workflow run."
      },
      "trigger_data": {
        "type": "string",
        "description": "Limits the results to only messages that were generated with the given data. See [trigger data filtering](https://docs.knock.app/api-reference/overview/trigger-data-filtering) for more information."
      },
      "inserted_at.gt": {
        "type": "string",
        "description": "Limits the results to items inserted after the given date."
      },
      "inserted_at.gte": {
        "type": "string",
        "description": "Limits the results to items inserted after or on the given date."
      },
      "inserted_at.lt": {
        "type": "string",
        "description": "Limits the results to items inserted before the given date."
      },
      "inserted_at.lte": {
        "type": "string",
        "description": "Limits the results to items inserted before or on the given date."
      },
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "id": {
        "type": "string",
        "description": "Unique identifier for the object."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "collection",
      "id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "listMessagesForObject",
    "method": "GET",
    "path": "/v1/objects/{collection}/{id}/messages",
    "args": {
      "path": [
        "collection",
        "id"
      ],
      "query": [
        "after",
        "before",
        "page_size",
        "tenant",
        "channel_id",
        "status",
        "engagement_status",
        "message_ids",
        "workflow_categories",
        "source",
        "workflow_run_id",
        "workflow_recipient_run_id",
        "trigger_data",
        "inserted_at.gt",
        "inserted_at.gte",
        "inserted_at.lt",
        "inserted_at.lte"
      ]
    }
  }
};

export default tool;
