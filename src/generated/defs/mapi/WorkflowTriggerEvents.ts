// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A trigger event that can automatically trigger a workflow. Can be an audience trigger or a source event trigger.",
  "oneOf": [
    {
      "$ref": "#/$defs/AudienceTrigger"
    },
    {
      "$ref": "#/$defs/SourceEventTrigger"
    }
  ],
  "type": "object"
};

export default def;
