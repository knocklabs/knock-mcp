// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "An update tenant step. Updates properties of a specific tenant referenced in the workflow.",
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
      "description": "The settings for the update tenant step.",
      "properties": {
        "recipient_gid": {
          "description": "The global identifier (GID) of the tenant to update. Required when recipient_mode is 'reference'. Format: gid://Object/$tenants/{id}",
          "type": [
            "string",
            "null"
          ]
        },
        "recipient_mode": {
          "description": "The recipient mode determining how the tenant is selected. 'current' uses the workflow's current tenant. 'reference' uses a specific tenant ID.",
          "enum": [
            "current",
            "reference"
          ],
          "type": "string"
        },
        "update_properties": {
          "description": "A JSON string or Liquid template that evaluates to the properties to update on the tenant.",
          "type": "string"
        }
      },
      "required": [
        "recipient_mode",
        "update_properties"
      ],
      "type": "object"
    },
    "type": {
      "description": "The type of the workflow step.",
      "enum": [
        "update_tenant"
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
