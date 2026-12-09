// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "bulk_delete_subscriptions",
  "title": "Bulk delete subscriptions",
  "description": "Delete subscriptions for many objects in a single collection type. If a subscription for an object in the collection doesn't exist, it will be skipped.",
  "toolset": "objects",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": false,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "subscriptions": {
        "description": "A nested list of subscriptions.",
        "items": {
          "description": "A list of subscriptions. 1 subscribed-to id, and N subscriber recipients.",
          "properties": {
            "id": {
              "description": "Unique identifier for the object.",
              "type": "string"
            },
            "recipients": {
              "description": "The recipients of the subscription. You can subscribe up to 100 recipients to an object at a time.",
              "items": {
                "$ref": "#/$defs/RecipientReference"
              },
              "type": "array"
            }
          },
          "required": [
            "id",
            "recipients"
          ],
          "type": "object"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "collection",
      "subscriptions"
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
    "operationId": "bulkDeleteSubscriptions",
    "method": "POST",
    "path": "/v1/objects/{collection}/bulk/subscriptions/delete",
    "args": {
      "path": [
        "collection"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "subscriptions"
        ]
      }
    }
  }
};

export default tool;
