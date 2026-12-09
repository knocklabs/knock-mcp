// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "preview_template",
  "title": "Preview a template",
  "description": "Renders a template preview, without requiring a template to be persisted within Knock.\nThis is useful for previewing templates in isolation, without the need to use a workflow.\n\nFor email templates, you can optionally specify a layout by key or provide inline layout content.",
  "toolset": "templates",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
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
      "actor": {
        "anyOf": [
          {
            "$ref": "#/$defs/RecipientReference"
          },
          {
            "type": "null"
          }
        ],
        "description": "The actor to reference in the preview."
      },
      "channel_type": {
        "description": "The channel type of the template to preview.",
        "enum": [
          "email",
          "sms",
          "push",
          "chat",
          "in_app_feed"
        ],
        "type": "string"
      },
      "data": {
        "additionalProperties": true,
        "description": "The data to pass to the template for rendering.",
        "type": "object"
      },
      "layout": {
        "description": "Email layout configuration. Only applicable for email channel type. Falls back to environment default if not provided.",
        "properties": {
          "html_content": {
            "description": "Inline HTML content for the layout. Must include `{{ content }}` placeholder.",
            "type": [
              "string",
              "null"
            ]
          },
          "key": {
            "description": "The key of an existing email layout to use.",
            "type": [
              "string",
              "null"
            ]
          },
          "text_content": {
            "description": "Inline text content for the layout.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "type": [
          "object",
          "null"
        ]
      },
      "recipient": {
        "$ref": "#/$defs/RecipientReference"
      },
      "template": {
        "description": "The template content to preview. Structure depends on channel_type. Full schema: call get_tool_schema with {\"tool\": \"preview_template\", \"field\": \"template\"} before building this value.",
        "type": "object"
      },
      "tenant": {
        "description": "The tenant to associate with the preview. Must not contain whitespace.",
        "type": [
          "string",
          "null"
        ]
      },
      "workflow": {
        "description": "Optional workflow context for variable hydration. When provided, recipient/actor/tenant are resolved via Knock.",
        "properties": {
          "categories": {
            "description": "Workflow categories.",
            "items": {
              "type": "string"
            },
            "type": [
              "array",
              "null"
            ]
          },
          "commercial": {
            "description": "Whether the workflow is marked as commercial messaging.",
            "type": [
              "boolean",
              "null"
            ]
          },
          "key": {
            "description": "The workflow key.",
            "type": "string"
          },
          "override_preferences": {
            "description": "Whether to ignore recipient preferences for a given type of notification. If true, will send for every channel in the workflow even if the recipient has opted out of a certain kind. Defaults to false.",
            "type": [
              "boolean",
              "null"
            ]
          }
        },
        "required": [
          "key"
        ],
        "type": [
          "object",
          "null"
        ]
      }
    },
    "$defs": {
      "RecipientReference": {
        "description": "A recipient reference, used when referencing a recipient by either their ID (for a user), or by a reference for an object.",
        "oneOf": [
          {
            "description": "A user ID.",
            "type": "string"
          },
          {
            "description": "An object reference.",
            "properties": {
              "collection": {
                "description": "The collection of the object.",
                "type": "string"
              },
              "id": {
                "description": "The ID of the object.",
                "type": "string"
              }
            },
            "required": [
              "id",
              "collection"
            ],
            "type": "object"
          }
        ],
        "type": "object"
      }
    }
  },
  "summarizedFields": [
    "template"
  ],
  "fullInputSchema": {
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
      "actor": {
        "anyOf": [
          {
            "$ref": "#/$defs/RecipientReference"
          },
          {
            "type": "null"
          }
        ],
        "description": "The actor to reference in the preview."
      },
      "channel_type": {
        "description": "The channel type of the template to preview.",
        "enum": [
          "email",
          "sms",
          "push",
          "chat",
          "in_app_feed"
        ],
        "type": "string"
      },
      "data": {
        "additionalProperties": true,
        "description": "The data to pass to the template for rendering.",
        "type": "object"
      },
      "layout": {
        "description": "Email layout configuration. Only applicable for email channel type. Falls back to environment default if not provided.",
        "properties": {
          "html_content": {
            "description": "Inline HTML content for the layout. Must include `{{ content }}` placeholder.",
            "type": [
              "string",
              "null"
            ]
          },
          "key": {
            "description": "The key of an existing email layout to use.",
            "type": [
              "string",
              "null"
            ]
          },
          "text_content": {
            "description": "Inline text content for the layout.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "type": [
          "object",
          "null"
        ]
      },
      "recipient": {
        "$ref": "#/$defs/RecipientReference"
      },
      "template": {
        "anyOf": [
          {
            "$ref": "#/$defs/EmailTemplate"
          },
          {
            "$ref": "#/$defs/SmsTemplate"
          },
          {
            "$ref": "#/$defs/PushTemplate"
          },
          {
            "$ref": "#/$defs/ChatTemplate"
          },
          {
            "$ref": "#/$defs/InAppFeedTemplate"
          }
        ],
        "description": "The template content to preview. Structure depends on channel_type.",
        "type": "object"
      },
      "tenant": {
        "description": "The tenant to associate with the preview. Must not contain whitespace.",
        "type": [
          "string",
          "null"
        ]
      },
      "workflow": {
        "description": "Optional workflow context for variable hydration. When provided, recipient/actor/tenant are resolved via Knock.",
        "properties": {
          "categories": {
            "description": "Workflow categories.",
            "items": {
              "type": "string"
            },
            "type": [
              "array",
              "null"
            ]
          },
          "commercial": {
            "description": "Whether the workflow is marked as commercial messaging.",
            "type": [
              "boolean",
              "null"
            ]
          },
          "key": {
            "description": "The workflow key.",
            "type": "string"
          },
          "override_preferences": {
            "description": "Whether to ignore recipient preferences for a given type of notification. If true, will send for every channel in the workflow even if the recipient has opted out of a certain kind. Defaults to false.",
            "type": [
              "boolean",
              "null"
            ]
          }
        },
        "required": [
          "key"
        ],
        "type": [
          "object",
          "null"
        ]
      }
    }
  },
  "definitions": [
    "ChatTemplate",
    "EmailButtonSetBlock",
    "EmailButtonSetBlockButton",
    "EmailDividerBlock",
    "EmailHtmlBlock",
    "EmailImageBlock",
    "EmailMarkdownBlock",
    "EmailPartialBlock",
    "EmailTemplate",
    "EmailVisualBlocks",
    "InAppFeedTemplate",
    "PushTemplate",
    "RecipientReference",
    "SmsTemplate"
  ],
  "request": {
    "api": "mapi",
    "operationId": "previewTemplate",
    "method": "POST",
    "path": "/v1/templates/preview",
    "args": {
      "path": [],
      "query": [
        "environment",
        "branch"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "actor",
          "channel_type",
          "data",
          "layout",
          "recipient",
          "template",
          "tenant",
          "workflow"
        ]
      }
    }
  }
};

export default tool;
