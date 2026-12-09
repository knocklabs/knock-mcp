// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An in-app feed template.",
  "properties": {
    "action_buttons": {
      "description": "The action buttons of the in-app feed message.",
      "items": {
        "description": "A single-action button to be rendered in an in-app feed cell.",
        "properties": {
          "action": {
            "description": "The URI for this action.",
            "type": "string"
          },
          "label": {
            "description": "The label of the action button.",
            "type": "string"
          }
        },
        "required": [
          "label",
          "action"
        ],
        "type": "object"
      },
      "type": "array"
    },
    "action_url": {
      "description": "The URL to navigate to when the in-app feed is tapped. Can be omitted for multi-action templates, where the action buttons will be used instead.",
      "type": [
        "string",
        "null"
      ]
    },
    "markdown_body": {
      "description": "The markdown body of the in-app feed.",
      "type": "string"
    }
  },
  "required": [
    "markdown_body"
  ],
  "type": "object"
};

export default def;
