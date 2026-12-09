// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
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
};

export default def;
