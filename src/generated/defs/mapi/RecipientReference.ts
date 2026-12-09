// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A recipient reference, used when referencing a recipient by either their ID (for a user), or by a reference for an object.",
  "oneOf": [
    {
      "description": "A user ID.",
      "type": "string"
    },
    {
      "description": "An object reference.",
      "properties": {
        "collection": {
          "description": "The collection of the object.",
          "type": "string"
        },
        "id": {
          "description": "The ID of the object.",
          "type": "string"
        }
      },
      "required": [
        "id",
        "collection"
      ],
      "type": "object"
    }
  ],
  "type": "object"
};

export default def;
