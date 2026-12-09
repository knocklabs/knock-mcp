// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "SMS channel settings. Only used as configuration as part of a workflow channel step.",
  "properties": {
    "link_tracking": {
      "description": "Whether to track link clicks on SMS notifications.",
      "type": "boolean"
    }
  },
  "type": "object"
};

export default def;
