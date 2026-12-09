// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "Specifies a recipient in a request. This can either be a user identifier (string), an inline user request (object), or an inline object request, which is determined by the presence of a `collection` property.",
  "oneOf": [
    {
      "description": "The ID of the user which is used as the reference for the recipient.",
      "type": "string"
    },
    {
      "$ref": "#/$defs/InlineIdentifyUserRequest"
    },
    {
      "$ref": "#/$defs/InlineIdentifyObjectRequest"
    }
  ]
};

export default def;
