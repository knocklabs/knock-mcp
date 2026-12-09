// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A request template for a fetch function step.",
  "properties": {
    "body": {
      "description": "The body of the request. Only used for POST or PUT requests.",
      "type": [
        "string",
        "null"
      ]
    },
    "headers": {
      "description": "The headers of the request. Can be a template string or a list of key-value pairs.",
      "oneOf": [
        {
          "description": "A template string that should resolve to a JSON object representing the headers.",
          "type": "string"
        },
        {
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
        }
      ],
      "type": "object"
    },
    "method": {
      "description": "The HTTP method of the request.",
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
      "description": "The query params of the request. Can be a template string or a list of key-value pairs.",
      "oneOf": [
        {
          "description": "A template string that should resolve to a JSON object representing the query params.",
          "type": "string"
        },
        {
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
        }
      ],
      "type": "object"
    },
    "url": {
      "description": "The URL of the request.",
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
