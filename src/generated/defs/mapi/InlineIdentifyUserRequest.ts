// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "additionalProperties": false,
  "description": "A user recipient with optional identify properties. When email or name are provided, the user is created or updated as part of the workflow run. The collection is always `$users` and should not be sent.",
  "properties": {
    "email": {
      "description": "The email address to set on the user.",
      "type": [
        "string",
        "null"
      ]
    },
    "id": {
      "description": "The ID of the user.",
      "type": "string"
    },
    "name": {
      "description": "The display name to set on the user.",
      "type": [
        "string",
        "null"
      ]
    }
  },
  "required": [
    "id"
  ],
  "type": "object"
};

export default def;
