// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "update_guide_group",
  "title": "Update a guide group",
  "description": "Updates a guide group's display interval, preview URL, and display sequence. Every field is\noptional, and a field left out stays as it is. Pass null to clear the display interval or the\npreview URL.\n\nThe display sequence replaces the whole order and needs both lists. Each key must name a guide\nin the environment that isn't archived, and may appear only once. Guides left out keep their\nrelative order and go to the back as throttled.\n\nThe change applies to the environment immediately, including production. It is not committed\nor promoted. Nothing changes when any field is invalid. Returns a 404 for any key other than\n`default`.",
  "toolset": "guides",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "guide_group_key": {
        "type": "string",
        "description": "The key of the guide group. Only `default` exists."
      },
      "guide_group": {
        "$ref": "#/$defs/GuideGroupRequest"
      }
    },
    "required": [
      "guide_group_key",
      "guide_group"
    ],
    "$defs": {
      "GuideGroupDisplayInterval": {
        "description": "How long to wait after one throttled guide is shown before showing the next, as a unit and a value.",
        "properties": {
          "unit": {
            "description": "The unit of time.",
            "enum": [
              "minutes",
              "hours",
              "days"
            ],
            "type": "string"
          },
          "value": {
            "description": "The number of units. Must be greater than 0.",
            "minimum": 1,
            "type": "integer"
          }
        },
        "required": [
          "unit",
          "value"
        ],
        "type": "object"
      },
      "GuideGroupDisplaySequence": {
        "description": "The order the group's guides are shown in, as lists of guide keys. Unthrottled guides come first.",
        "properties": {
          "throttled": {
            "description": "The keys of the guides that wait for the group's display interval, in display order.",
            "items": {
              "type": "string"
            },
            "type": "array"
          },
          "unthrottled": {
            "description": "The keys of the guides that skip the group's display interval, in display order.",
            "items": {
              "type": "string"
            },
            "type": "array"
          }
        },
        "required": [
          "unthrottled",
          "throttled"
        ],
        "type": "object"
      },
      "GuideGroupRequest": {
        "description": "The guide group fields to change. Every field is optional, and a field left out stays as it is.",
        "properties": {
          "display_interval": {
            "anyOf": [
              {
                "$ref": "#/$defs/GuideGroupDisplayInterval"
              },
              {
                "type": "null"
              }
            ],
            "description": "How long to wait after one throttled guide is shown before showing the next. Pass null to remove the wait.",
            "type": "object"
          },
          "display_sequence": {
            "$ref": "#/$defs/GuideGroupDisplaySequence"
          },
          "preview_url": {
            "description": "An http or https URL that guide previews open, unless a guide sets its own. Pass null to clear it.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "updateGuideGroup",
    "method": "PUT",
    "path": "/v1/guide_groups/{guide_group_key}",
    "args": {
      "path": [
        "guide_group_key"
      ],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "guide_group"
        ]
      }
    }
  }
};

export default tool;
