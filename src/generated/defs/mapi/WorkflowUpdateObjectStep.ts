// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An update object step. Updates properties of a specific object referenced in the workflow.",
  "properties": {
    "conditions": {
      "anyOf": [
        {
          "$ref": "#/$defs/ConditionGroup"
        },
        {
          "type": "null"
        }
      ],
      "description": "A conditions object that describes one or more conditions to be met in order for the step to be executed.",
      "type": "object"
    },
    "description": {
      "description": "An arbitrary string attached to a workflow step. Useful for adding notes about the workflow for internal purposes.",
      "type": [
        "string",
        "null"
      ]
    },
    "name": {
      "description": "A name for the workflow step.",
      "type": [
        "string",
        "null"
      ]
    },
    "ref": {
      "description": "The reference key of the workflow step. Must be unique per workflow.",
      "type": "string"
    },
    "settings": {
      "description": "The settings for the update object step.",
      "properties": {
        "recipient_gid": {
          "description": "The global identifier (GID) of the object to update. Format: gid://Object/{collection}/{id}",
          "type": "string"
        },
        "update_properties": {
          "description": "A JSON string or Liquid template that evaluates to the properties to update on the object.",
          "type": "string"
        }
      },
      "required": [
        "recipient_gid",
        "update_properties"
      ],
      "type": "object"
    },
    "type": {
      "description": "The type of the workflow step.",
      "enum": [
        "update_object"
      ],
      "type": "string"
    }
  },
  "required": [
    "type",
    "ref",
    "settings"
  ],
  "type": "object"
};

export default def;
