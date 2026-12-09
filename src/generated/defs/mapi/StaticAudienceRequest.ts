// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Request body for creating/updating a static audience.",
  "properties": {
    "description": {
      "description": "A description of the audience.",
      "maxLength": 255,
      "type": [
        "string",
        "null"
      ]
    },
    "name": {
      "description": "The name of the audience.",
      "type": "string"
    },
    "type": {
      "description": "The type of audience. Set to `static` for static audiences.",
      "enum": [
        "static"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "name"
  ],
  "type": "object"
};

export default def;
