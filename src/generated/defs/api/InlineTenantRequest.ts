// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An request to set a tenant inline.",
  "oneOf": [
    {
      "description": "The unique identifier for the tenant.",
      "type": "string"
    },
    {
      "$ref": "#/$defs/TenantRequest"
    }
  ]
};

export default def;
