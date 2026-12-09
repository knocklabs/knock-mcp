// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Push channel settings. Only used as configuration as part of a workflow channel step.",
  "properties": {
    "token_deregistration": {
      "description": "Whether to deregister a push-token when a push send hard bounces. This is to prevent the same token from being used for future pushes.",
      "type": "boolean"
    }
  },
  "type": "object"
};

export default def;
