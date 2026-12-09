// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "The visual blocks that make up the email template.",
  "items": {
    "anyOf": [
      {
        "$ref": "#/$defs/EmailButtonSetBlock"
      },
      {
        "$ref": "#/$defs/EmailDividerBlock"
      },
      {
        "$ref": "#/$defs/EmailHtmlBlock"
      },
      {
        "$ref": "#/$defs/EmailImageBlock"
      },
      {
        "$ref": "#/$defs/EmailMarkdownBlock"
      },
      {
        "$ref": "#/$defs/EmailPartialBlock"
      }
    ],
    "type": "object"
  },
  "type": "array"
};

export default def;
