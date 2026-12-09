// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A rule that controls when a guide should be shown based on the user's location in the application. At least one of `pathname` or `search` must be provided.",
  "properties": {
    "directive": {
      "default": "allow",
      "description": "Whether to allow or block the guide at the specified location.",
      "enum": [
        "allow",
        "block"
      ],
      "type": "string"
    },
    "pathname": {
      "description": "The URL pathname pattern to match against. Must be a valid URI path.",
      "type": "string"
    },
    "search": {
      "description": "The URL query string pattern to match against (without the leading '?'). Supports URLPattern API syntax.",
      "type": "string"
    }
  },
  "required": [
    "directive"
  ],
  "type": "object"
};

export default def;
