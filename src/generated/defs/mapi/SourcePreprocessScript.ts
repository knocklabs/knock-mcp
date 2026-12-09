// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A script that runs before source events are mapped.",
  "properties": {
    "language": {
      "description": "The programming language used by the preprocess script.",
      "enum": [
        "javascript"
      ],
      "type": "string"
    },
    "source": {
      "description": "The source code for the preprocess script.",
      "type": "string"
    }
  },
  "required": [
    "source",
    "language"
  ],
  "type": "object"
};

export default def;
