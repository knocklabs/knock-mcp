// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Request body for creating/updating a dynamic audience.",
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
    "segments": {
      "description": "A list of segments that define the dynamic audience membership criteria. Each segment contains one or more conditions joined by AND. Multiple segments are joined by OR. At most 10 segments.",
      "items": {
        "properties": {
          "conditions": {
            "description": "A list of conditions within this segment, joined by AND. At most 10 conditions.",
            "items": {
              "$ref": "#/$defs/AudienceCondition"
            },
            "maxItems": 10,
            "type": "array"
          }
        },
        "required": [
          "conditions"
        ],
        "type": "object"
      },
      "maxItems": 10,
      "type": "array"
    },
    "type": {
      "description": "The type of audience. Set to `dynamic` for dynamic audiences.",
      "enum": [
        "dynamic"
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
