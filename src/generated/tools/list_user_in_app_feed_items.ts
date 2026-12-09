// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_user_in_app_feed_items",
  "title": "List feed items",
  "description": "Returns a paginated list of feed items for a user in reverse chronological order, including metadata about the feed. If the user has not yet been identified within Knock, an empty feed will be returned.\n\nYou can customize the response using [response filters](https://docs.knock.app/integrations/in-app/knock#customizing-api-response-content) to exclude or only include specific properties on your resources.\n\n**Notes:**\n* When making this call from a client-side environment, use your publishable key along with a user token.\n* This endpoint’s rate limit is always scoped per-user and per-environment. This is true even for requests made without a signed user token.\n* Any [attachments](https://docs.knock.app/integrations/email/attachments) present in trigger data are automatically excluded from both the `data` and `activities` fields of `UserInAppFeedResponse`.",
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
      "user_id": {
        "type": "string",
        "description": "The unique identifier of the user."
      },
      "id": {
        "format": "uuid",
        "type": "string",
        "description": "The unique identifier for the channel."
      },
      "status": {
        "enum": [
          "unread",
          "read",
          "unseen",
          "seen",
          "all"
        ],
        "type": "string",
        "description": "The status of the feed items."
      },
      "source": {
        "type": "string",
        "description": "The workflow key associated with the message in the feed."
      },
      "tenant": {
        "type": "string",
        "description": "The tenant associated with the feed items."
      },
      "has_tenant": {
        "type": "boolean",
        "description": "Whether the feed items have a tenant."
      },
      "workflow_categories": {
        "items": {
          "type": "string"
        },
        "type": "array",
        "description": "The workflow categories of the feed items."
      },
      "archived": {
        "enum": [
          "exclude",
          "include",
          "only"
        ],
        "type": "string",
        "description": "The archived status of the feed items."
      },
      "trigger_data": {
        "type": "string",
        "description": "The trigger data of the feed items (as a JSON string)."
      },
      "locale": {
        "type": "string",
        "description": "The locale to render the feed items in. Must be in the IETF 5646 format (e.g. `en-US`). When not provided, will default to the locale that the feed items were rendered in. Only available for enterprise plan customers using custom translations."
      },
      "exclude": {
        "type": "string",
        "description": "Comma-separated list of field paths to exclude from the response. Use dot notation for nested fields (e.g., `entries.archived_at`). Limited to 3 levels deep."
      },
      "mode": {
        "default": "rich",
        "enum": [
          "compact",
          "rich"
        ],
        "type": "string",
        "description": "The mode to render the feed items in. Can be `compact` or `rich`. Defaults to `rich`. When `mode` is `compact`, feed items will not have `activities` and `total_activities` fields; the `data` field will not include nested arrays and objects; and the `actors` field will only have up to one actor."
      },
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
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "user_id",
      "id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "listUserInAppFeedItems",
    "method": "GET",
    "path": "/v1/users/{user_id}/feeds/{id}",
    "args": {
      "path": [
        "user_id",
        "id"
      ],
      "query": [
        "status",
        "source",
        "tenant",
        "has_tenant",
        "workflow_categories",
        "archived",
        "trigger_data",
        "locale",
        "exclude",
        "mode",
        "after",
        "before",
        "page_size",
        "inserted_at.gt",
        "inserted_at.gte",
        "inserted_at.lt",
        "inserted_at.lte"
      ]
    }
  }
};

export default tool;
