// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "delete_subscriptions_for_object",
  "title": "Delete subscriptions",
  "description": "Delete subscriptions for the specified recipients from an object. Returns the list of deleted subscriptions.",
  "toolset": "objects",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "object_id": {
        "type": "string",
        "description": "Unique identifier for the object."
      },
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
      },
      "recipients": {
        "description": "The recipients of the subscription. You can subscribe up to 100 recipients to an object at a time.",
        "items": {
          "$ref": "#/$defs/RecipientReference"
        },
        "type": "array"
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "object_id",
      "collection",
      "recipients"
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
    "operationId": "deleteSubscriptionsForObject",
    "method": "DELETE",
    "path": "/v1/objects/{collection}/{object_id}/subscriptions",
    "args": {
      "path": [
        "object_id",
        "collection"
      ],
      "query": [],
      "body": {
        "mode": "flat",
        "fields": [
          "recipients"
        ]
      }
    }
  }
};

export default tool;
