// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A chat template.",
  "properties": {
    "json_body": {
      "description": "A JSON template for the chat notification message payload. Only present if not using the markdown body.",
      "type": [
        "string",
        "null"
      ]
    },
    "markdown_body": {
      "description": "The markdown body of the chat template.",
      "type": "string"
    },
    "summary": {
      "description": "The summary of the chat template. Used by some chat apps in their push notifications.",
      "type": "string"
    }
  },
  "required": [
    "markdown_body"
  ],
  "type": "object"
};

export default def;
