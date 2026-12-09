// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An audience trigger that automatically triggers the workflow when a user enters an audience. Read more in the [docs](https://docs.knock.app/send-notifications/triggering-workflows/audiences).",
  "properties": {
    "audience_action_type": {
      "description": "The action type that triggers the workflow.",
      "enum": [
        "member_added"
      ],
      "type": "string"
    },
    "audience_key": {
      "description": "The unique key of the audience that triggers the workflow.",
      "type": "string"
    },
    "type": {
      "description": "The trigger event type.",
      "enum": [
        "audience"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "audience_key",
    "audience_action_type"
  ],
  "type": "object"
};

export default def;
