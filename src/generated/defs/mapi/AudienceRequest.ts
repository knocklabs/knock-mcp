// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An audience object with attributes to create or update an audience. Use `type: static` for audiences with explicitly managed members, or `type: dynamic` for audiences with segment-based membership.",
  "oneOf": [
    {
      "$ref": "#/$defs/StaticAudienceRequest"
    },
    {
      "$ref": "#/$defs/DynamicAudienceRequest"
    }
  ],
  "type": "object"
};

export default def;
