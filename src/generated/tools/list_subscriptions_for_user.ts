// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_subscriptions_for_user",
  "title": "List user subscriptions",
  "description": "Retrieves a paginated list of subscriptions for a specific user, in descending order.",
  "toolset": "objects",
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
        "description": "The user ID to list subscriptions for."
      },
      "include": {
        "items": {
          "enum": [
            "preferences"
          ],
          "type": "string"
        },
        "type": "array",
        "description": "Associated resources to include in the response."
      },
      "objects[]": {
        "items": {
          "$ref": "#/$defs/RecipientReference"
        },
        "type": "array",
        "description": "Only returns subscriptions for the specified object references."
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
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "user_id"
    ],
    "$defs": {
      "RecipientReference": {
        "description": "A reference to a recipient, either a user identifier (string) or an object reference (ID, collection).",
        "oneOf": [
          {
            "description": "The ID of the user which is used as the reference for the recipient.",
            "type": "string"
          },
          {
            "description": "A reference to a recipient object.",
            "properties": {
              "collection": {
                "description": "The collection the recipient object belongs to.",
                "type": "string"
              },
              "id": {
                "description": "An identifier for the recipient object.",
                "type": "string"
              }
            },
            "type": "object"
          }
        ]
      }
    }
  },
  "request": {
    "api": "api",
    "operationId": "listSubscriptionsForUser",
    "method": "GET",
    "path": "/v1/users/{user_id}/subscriptions",
    "args": {
      "path": [
        "user_id"
      ],
      "query": [
        "include",
        "objects[]",
        "after",
        "before",
        "page_size"
      ]
    }
  }
};

export default tool;
