// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A webhook template. By default, a webhook step will use the request settings you configured in your webhook channel. You can override this as you see fit on a per-step basis.",
  "properties": {
    "body": {
      "description": "The body of the request. Only used for POST or PUT requests.",
      "type": [
        "string",
        "null"
      ]
    },
    "headers": {
      "description": "A list of key-value pairs for the request headers. Each object should contain key and value fields with string values.",
      "items": {
        "properties": {
          "key": {
            "description": "The key of the header.",
            "type": "string"
          },
          "value": {
            "description": "The value of the header.",
            "type": "string"
          }
        },
        "required": [
          "key",
          "value"
        ],
        "type": "object"
      },
      "type": "array"
    },
    "method": {
      "description": "The HTTP method of the webhook.",
      "enum": [
        "get",
        "post",
        "put",
        "delete",
        "patch"
      ],
      "type": "string"
    },
    "query_params": {
      "description": "A list of key-value pairs for the request query params. Each object should contain key and value fields with string values.",
      "items": {
        "properties": {
          "key": {
            "description": "The key of the query param.",
            "type": "string"
          },
          "value": {
            "description": "The value of the query param.",
            "type": "string"
          }
        },
        "required": [
          "key",
          "value"
        ],
        "type": "object"
      },
      "type": "array"
    },
    "url": {
      "description": "The URL of the webhook.",
      "type": "string"
    }
  },
  "required": [
    "url",
    "method"
  ],
  "type": "object"
};

export default def;
