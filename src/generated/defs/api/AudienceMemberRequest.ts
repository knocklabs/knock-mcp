// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An audience member.",
  "properties": {
    "tenant": {
      "description": "The unique identifier for the tenant.",
      "type": [
        "string",
        "null"
      ]
    },
    "user": {
      "allOf": [
        {
          "$ref": "#/$defs/InlineIdentifyUserRequest"
        }
      ],
      "description": "A user object. At minimum must contain an `id` property."
    }
  },
  "required": [
    "user"
  ],
  "type": "object"
};

export default def;
