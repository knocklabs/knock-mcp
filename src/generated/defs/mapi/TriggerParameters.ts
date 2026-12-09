// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Optional parameters to customize the triggered workflow run.",
  "properties": {
    "actor": {
      "description": "A liquid template string that will be evaluated to determine the actor.",
      "type": [
        "string",
        "null"
      ]
    },
    "cancellation_key": {
      "description": "A liquid template string that will be evaluated to determine the cancellation key.",
      "type": [
        "string",
        "null"
      ]
    },
    "data": {
      "description": "A liquid template string that will be evaluated and passed as the data payload.",
      "type": [
        "string",
        "null"
      ]
    },
    "recipients": {
      "description": "A liquid template string that will be evaluated to determine recipients.",
      "type": [
        "string",
        "null"
      ]
    },
    "tenant": {
      "description": "A liquid template string that will be evaluated to determine the tenant.",
      "type": [
        "string",
        "null"
      ]
    }
  },
  "type": [
    "object",
    "null"
  ]
};

export default def;
