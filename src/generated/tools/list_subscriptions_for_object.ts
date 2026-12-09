// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_subscriptions_for_object",
  "title": "List subscriptions",
  "description": "List subscriptions for an object. Either list the recipients that subscribe to the provided object, or list the objects that the provided object is subscribed to. Determined by the `mode` query parameter.",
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
      "mode": {
        "default": "object",
        "enum": [
          "recipient",
          "object"
        ],
        "type": "string",
        "description": "Mode of the request. `recipient` to list the objects that the provided object is subscribed to, `object` to list the recipients that subscribe to the provided object."
      },
      "include": {
        "items": {
          "enum": [
            "preferences"
          ],
          "type": "string"
        },
        "type": "array",
        "description": "Additional fields to include in the response."
      },
      "recipients[]": {
        "items": {
          "$ref": "#/$defs/RecipientReference"
        },
        "type": "array",
        "description": "Recipients to filter by (only used if mode is `object`)."
      },
      "objects[]": {
        "items": {
          "$ref": "#/$defs/ObjectReference"
        },
        "type": "array",
        "description": "Objects to filter by (only used if mode is `recipient`)."
      },
      "object_id": {
        "type": "string",
        "description": "Unique identifier for the object."
      },
      "collection": {
        "type": "string",
        "description": "The collection this object belongs to."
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
      "object_id",
      "collection"
    ],
    "$defs": {
      "ObjectReference": {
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
      },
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
    "operationId": "listSubscriptionsForObject",
    "method": "GET",
    "path": "/v1/objects/{collection}/{object_id}/subscriptions",
    "args": {
      "path": [
        "object_id",
        "collection"
      ],
      "query": [
        "mode",
        "include",
        "recipients[]",
        "objects[]",
        "after",
        "before",
        "page_size"
      ]
    }
  }
};

export default tool;
