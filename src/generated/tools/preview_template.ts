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
    },
    "$defs": {
      "ChatTemplate": {
        "description": "A chat template.",
        "properties": {
          "json_body": {
            "description": "A JSON template for the chat notification message payload. Only present if not using the markdown body.",
            "type": [
              "string",
              "null"
            ]
          },
          "markdown_body": {
            "description": "The markdown body of the chat template.",
            "type": "string"
          },
          "summary": {
            "description": "The summary of the chat template. Used by some chat apps in their push notifications.",
            "type": "string"
          }
        },
        "required": [
          "markdown_body"
        ],
        "type": "object"
      },
      "EmailButtonSetBlock": {
        "description": "A button set block in an email template.",
        "properties": {
          "buttons": {
            "description": "A list of buttons in the button set.",
            "items": {
              "$ref": "#/$defs/EmailButtonSetBlockButton"
            },
            "type": "array"
          },
          "id": {
            "description": "The ID of the block.",
            "format": "uuid",
            "type": "string"
          },
          "layout_attrs": {
            "description": "The layout attributes of the block.",
            "properties": {
              "column_gap": {
                "description": "The column_gap layout attribute of the block.",
                "type": "integer"
              },
              "horizontal_align": {
                "description": "The horizontal alignment of the block.",
                "enum": [
                  "left",
                  "center",
                  "right"
                ],
                "type": "string"
              },
              "padding_bottom": {
                "description": "The padding_bottom layout attribute of the block.",
                "type": "integer"
              },
              "padding_left": {
                "description": "The padding_left layout attribute of the block.",
                "type": "integer"
              },
              "padding_right": {
                "description": "The padding_right layout attribute of the block.",
                "type": "integer"
              },
              "padding_top": {
                "description": "The padding_top layout attribute of the block.",
                "type": "integer"
              }
            },
            "required": [
              "padding_top",
              "padding_right",
              "padding_bottom",
              "padding_left",
              "horizontal_align",
              "column_gap"
            ],
            "type": "object"
          },
          "type": {
            "description": "The type of the block.",
            "enum": [
              "button_set"
            ],
            "type": "string"
          },
          "version": {
            "description": "The version of the block schema. This is automatically managed by Knock and should not be set manually. Currently all blocks are at version 1.",
            "type": "integer"
          }
        },
        "required": [
          "type",
          "buttons"
        ],
        "type": "object"
      },
      "EmailButtonSetBlockButton": {
        "description": "A button in a button set block.",
        "properties": {
          "action": {
            "description": "The action of the button.",
            "type": "string"
          },
          "label": {
            "description": "The label of the button.",
            "type": "string"
          },
          "size_attrs": {
            "description": "The size attributes of the button.",
            "properties": {
              "is_fullwidth": {
                "description": "Whether the button is full width.",
                "type": "boolean"
              },
              "size": {
                "description": "The size of the button.",
                "enum": [
                  "sm",
                  "md",
                  "lg"
                ],
                "type": "string"
              }
            },
            "type": "object"
          },
          "style_attrs": {
            "description": "The style attributes of the button.",
            "properties": {
              "background_color": {
                "description": "The background color of the button.",
                "type": "string"
              },
              "border_color": {
                "description": "The border color of the button.",
                "type": "string"
              },
              "border_radius": {
                "description": "The border radius of the button.",
                "type": "integer"
              },
              "border_width": {
                "description": "The border width of the button.",
                "type": "integer"
              },
              "text_color": {
                "description": "The text color of the button.",
                "type": "string"
              }
            },
            "type": "object"
          },
          "variant": {
            "description": "The variant of the button.",
            "enum": [
              "solid",
              "outline"
            ],
            "type": "string"
          }
        },
        "required": [
          "label",
          "action",
          "variant"
        ],
        "type": "object"
      },
      "EmailDividerBlock": {
        "description": "A divider block in an email template.",
        "properties": {
          "id": {
            "description": "The ID of the block.",
            "format": "uuid",
            "type": "string"
          },
          "layout_attrs": {
            "description": "The layout attributes of the block.",
            "properties": {
              "padding_bottom": {
                "description": "The padding_bottom layout attribute of the block.",
                "type": "integer"
              },
              "padding_left": {
                "description": "The padding_left layout attribute of the block.",
                "type": "integer"
              },
              "padding_right": {
                "description": "The padding_right layout attribute of the block.",
                "type": "integer"
              },
              "padding_top": {
                "description": "The padding_top layout attribute of the block.",
                "type": "integer"
              }
            },
            "required": [
              "padding_top",
              "padding_right",
              "padding_bottom",
              "padding_left"
            ],
            "type": "object"
          },
          "type": {
            "description": "The type of the block.",
            "enum": [
              "divider"
            ],
            "type": "string"
          },
          "version": {
            "description": "The version of the block schema. This is automatically managed by Knock and should not be set manually. Currently all blocks are at version 1.",
            "type": "integer"
          }
        },
        "required": [
          "type"
        ],
        "type": "object"
      },
      "EmailHtmlBlock": {
        "description": "An HTML block in an email template.",
        "properties": {
          "content": {
            "description": "The HTML content of the block. Supports Liquid templating with variables like `{{ recipient.name }}`, `{{ actor.name }}`, `{{ vars.app_name }}`, `{{ data.custom_field }}`, and `{{ tenant.name }}`. See the [template variables reference](https://docs.knock.app/designing-workflows/template-editor/variables) for available variables.",
            "type": "string"
          },
          "id": {
            "description": "The ID of the block.",
            "format": "uuid",
            "type": "string"
          },
          "layout_attrs": {
            "description": "The layout attributes of the block.",
            "properties": {
              "padding_bottom": {
                "description": "The padding_bottom layout attribute of the block.",
                "type": "integer"
              },
              "padding_left": {
                "description": "The padding_left layout attribute of the block.",
                "type": "integer"
              },
              "padding_right": {
                "description": "The padding_right layout attribute of the block.",
                "type": "integer"
              },
              "padding_top": {
                "description": "The padding_top layout attribute of the block.",
                "type": "integer"
              }
            },
            "required": [
              "padding_top",
              "padding_right",
              "padding_bottom",
              "padding_left"
            ],
            "type": "object"
          },
          "type": {
            "description": "The type of the block.",
            "enum": [
              "html"
            ],
            "type": "string"
          },
          "version": {
            "description": "The version of the block schema. This is automatically managed by Knock and should not be set manually. Currently all blocks are at version 1.",
            "type": "integer"
          }
        },
        "required": [
          "type",
          "content"
        ],
        "type": "object"
      },
      "EmailImageBlock": {
        "description": "An image block in an email template.",
        "properties": {
          "action": {
            "description": "Optional action URL for the image.",
            "type": [
              "string",
              "null"
            ]
          },
          "alt": {
            "description": "Alt text for the image.",
            "type": [
              "string",
              "null"
            ]
          },
          "id": {
            "description": "The ID of the block.",
            "format": "uuid",
            "type": "string"
          },
          "layout_attrs": {
            "description": "The layout attributes of the block.",
            "properties": {
              "horizontal_align": {
                "description": "The horizontal alignment of the block.",
                "enum": [
                  "left",
                  "center",
                  "right"
                ],
                "type": "string"
              },
              "padding_bottom": {
                "description": "The padding_bottom layout attribute of the block.",
                "type": "integer"
              },
              "padding_left": {
                "description": "The padding_left layout attribute of the block.",
                "type": "integer"
              },
              "padding_right": {
                "description": "The padding_right layout attribute of the block.",
                "type": "integer"
              },
              "padding_top": {
                "description": "The padding_top layout attribute of the block.",
                "type": "integer"
              }
            },
            "required": [
              "padding_top",
              "padding_right",
              "padding_bottom",
              "padding_left",
              "horizontal_align"
            ],
            "type": "object"
          },
          "style_attrs": {
            "description": "The style attributes of the image.",
            "properties": {
              "width": {
                "description": "The width of the image.",
                "type": "string"
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the block.",
            "enum": [
              "image"
            ],
            "type": "string"
          },
          "url": {
            "description": "The URL of the image to display.",
            "format": "uri",
            "type": "string"
          },
          "version": {
            "description": "The version of the block schema. This is automatically managed by Knock and should not be set manually. Currently all blocks are at version 1.",
            "type": "integer"
          }
        },
        "required": [
          "type",
          "url"
        ],
        "type": "object"
      },
      "EmailMarkdownBlock": {
        "description": "A markdown block in an email template.",
        "properties": {
          "content": {
            "description": "The markdown content of the block. Supports Liquid templating with variables like `{{ recipient.name }}`, `{{ actor.name }}`, `{{ vars.app_name }}`, `{{ data.custom_field }}`, and `{{ tenant.name }}`. See the [template variables reference](https://docs.knock.app/designing-workflows/template-editor/variables) for available variables.",
            "type": "string"
          },
          "id": {
            "description": "The ID of the block.",
            "format": "uuid",
            "type": "string"
          },
          "layout_attrs": {
            "description": "The layout attributes of the block.",
            "properties": {
              "padding_bottom": {
                "description": "The padding_bottom layout attribute of the block.",
                "type": "integer"
              },
              "padding_left": {
                "description": "The padding_left layout attribute of the block.",
                "type": "integer"
              },
              "padding_right": {
                "description": "The padding_right layout attribute of the block.",
                "type": "integer"
              },
              "padding_top": {
                "description": "The padding_top layout attribute of the block.",
                "type": "integer"
              }
            },
            "required": [
              "padding_top",
              "padding_right",
              "padding_bottom",
              "padding_left"
            ],
            "type": "object"
          },
          "type": {
            "description": "The type of the block.",
            "enum": [
              "markdown"
            ],
            "type": "string"
          },
          "variant": {
            "description": "The flavor of markdown to use for the block.",
            "enum": [
              "default"
            ],
            "type": "string"
          },
          "version": {
            "description": "The version of the block schema. This is automatically managed by Knock and should not be set manually. Currently all blocks are at version 1.",
            "type": "integer"
          }
        },
        "required": [
          "type",
          "content"
        ],
        "type": "object"
      },
      "EmailPartialBlock": {
        "description": "A partial block in an email template, used to render a reusable partial component.",
        "properties": {
          "attrs": {
            "additionalProperties": true,
            "description": "The attributes to pass to the partial block.",
            "type": "object"
          },
          "id": {
            "description": "The ID of the block.",
            "format": "uuid",
            "type": "string"
          },
          "key": {
            "description": "The key of the partial block to invoke.",
            "type": "string"
          },
          "layout_attrs": {
            "description": "The layout attributes of the block.",
            "properties": {
              "padding_bottom": {
                "description": "The padding_bottom layout attribute of the block.",
                "type": "integer"
              },
              "padding_left": {
                "description": "The padding_left layout attribute of the block.",
                "type": "integer"
              },
              "padding_right": {
                "description": "The padding_right layout attribute of the block.",
                "type": "integer"
              },
              "padding_top": {
                "description": "The padding_top layout attribute of the block.",
                "type": "integer"
              }
            },
            "required": [
              "padding_top",
              "padding_right",
              "padding_bottom",
              "padding_left"
            ],
            "type": "object"
          },
          "name": {
            "description": "The name of the partial block.",
            "type": "string"
          },
          "type": {
            "description": "The type of the block.",
            "enum": [
              "partial"
            ],
            "type": "string"
          },
          "version": {
            "description": "The version of the block schema. This is automatically managed by Knock and should not be set manually. Currently all blocks are at version 1.",
            "type": "integer"
          }
        },
        "required": [
          "type",
          "name",
          "key",
          "attrs"
        ],
        "type": "object"
      },
      "EmailTemplate": {
        "description": "An email message template.",
        "properties": {
          "html_body": {
            "description": "An HTML or MJML template for the email body. **Required** if `visual_blocks` is not provided. Only one of `html_body` or `visual_blocks` should be set. When `is_mjml` is true, this must contain MJML components. Supports Liquid templating with variables like `{{ recipient.name }}`, `{{ actor.name }}`, `{{ vars.app_name }}`, `{{ data.custom_field }}`, and `{{ tenant.name }}`. See the [template variables reference](https://docs.knock.app/designing-workflows/template-editor/variables) for available variables.",
            "type": [
              "string",
              "null"
            ]
          },
          "is_mjml": {
            "description": "Whether this template uses MJML format. When true, the template content will be compiled from MJML to HTML. Only valid when the selected layout is also MJML or when no layout is selected.",
            "type": [
              "boolean",
              "null"
            ]
          },
          "settings": {
            "description": "The [settings](https://docs.knock.app/integrations/email/settings) for the email template. Must be supplied with at least `layout_key`.",
            "properties": {
              "attachment_key": {
                "description": "The object path in the workflow trigger's `data` payload to resolve attachments.Defaults to `attachments`.",
                "type": [
                  "string",
                  "null"
                ]
              },
              "layout_key": {
                "description": "The `key` of the [email layout](https://docs.knock.app/integrations/email/layouts) that wraps the email template. When omitted, the email template will need to define the `<html>` structure.",
                "type": [
                  "string",
                  "null"
                ]
              },
              "pre_content": {
                "description": "A liquid template that will be injected into the email layout above the message template content. Useful for setting variables that should be available to the email layout.",
                "type": [
                  "string",
                  "null"
                ]
              }
            },
            "type": "object"
          },
          "subject": {
            "description": "The subject of the email. Supports Liquid templating with variables like `{{ recipient.name }}`, `{{ actor.name }}`, `{{ vars.app_name }}`, `{{ data.custom_field }}`, and `{{ tenant.name }}`. See the [template variables reference](https://docs.knock.app/designing-workflows/template-editor/variables) for available variables.",
            "type": "string"
          },
          "text_body": {
            "description": "A text template for the email body. When omitted, the email template will be autogenerated from the `html_body` or `visual_blocks`.",
            "type": [
              "string",
              "null"
            ]
          },
          "visual_blocks": {
            "anyOf": [
              {
                "$ref": "#/$defs/EmailVisualBlocks"
              },
              {
                "type": "null"
              }
            ],
            "description": "The visual blocks that make up the email template. **Required** if `html_body` is not provided. Only one of `html_body` or `visual_blocks` should be set.",
            "type": "object"
          }
        },
        "required": [
          "subject",
          "settings"
        ],
        "type": "object"
      },
      "EmailVisualBlocks": {
        "description": "The visual blocks that make up the email template.",
        "items": {
          "anyOf": [
            {
              "$ref": "#/$defs/EmailButtonSetBlock"
            },
            {
              "$ref": "#/$defs/EmailDividerBlock"
            },
            {
              "$ref": "#/$defs/EmailHtmlBlock"
            },
            {
              "$ref": "#/$defs/EmailImageBlock"
            },
            {
              "$ref": "#/$defs/EmailMarkdownBlock"
            },
            {
              "$ref": "#/$defs/EmailPartialBlock"
            }
          ],
          "type": "object"
        },
        "type": "array"
      },
      "InAppFeedTemplate": {
        "description": "An in-app feed template.",
        "properties": {
          "action_buttons": {
            "description": "The action buttons of the in-app feed message.",
            "items": {
              "description": "A single-action button to be rendered in an in-app feed cell.",
              "properties": {
                "action": {
                  "description": "The URI for this action.",
                  "type": "string"
                },
                "label": {
                  "description": "The label of the action button.",
                  "type": "string"
                }
              },
              "required": [
                "label",
                "action"
              ],
              "type": "object"
            },
            "type": "array"
          },
          "action_url": {
            "description": "The URL to navigate to when the in-app feed is tapped. Can be omitted for multi-action templates, where the action buttons will be used instead.",
            "type": [
              "string",
              "null"
            ]
          },
          "markdown_body": {
            "description": "The markdown body of the in-app feed.",
            "type": "string"
          }
        },
        "required": [
          "markdown_body"
        ],
        "type": "object"
      },
      "PushTemplate": {
        "description": "A push notification template.",
        "properties": {
          "settings": {
            "description": "The [settings](https://docs.knock.app/integrations/sms/settings-and-overrides) for the push template.",
            "properties": {
              "delivery_type": {
                "description": "The delivery type of the push notification. Set as silent to send a data-only notification. When set to `silent`, no body will be sent.",
                "enum": [
                  "silent",
                  "content"
                ],
                "type": "string"
              },
              "payload_overrides": {
                "description": "A JSON object that overrides the payload sent to the push provider.",
                "type": "string"
              }
            },
            "required": [
              "delivery_type"
            ],
            "type": "object"
          },
          "text_body": {
            "description": "The body of the push notification.",
            "type": "string"
          },
          "title": {
            "description": "The title of the push notification.",
            "type": "string"
          }
        },
        "required": [
          "title",
          "text_body",
          "settings"
        ],
        "type": "object"
      },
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
      },
      "SmsTemplate": {
        "description": "An SMS template.",
        "properties": {
          "settings": {
            "anyOf": [
              {
                "description": "The [settings](https://docs.knock.app/integrations/sms/settings-and-overrides) for the SMS template.",
                "properties": {
                  "payload_overrides": {
                    "description": "A JSON object that overrides the payload sent to the SMS provider.",
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "to_number": {
                    "description": "An override for the phone number to send the SMS to. When not set, defaults to `recipient.phone_number`.",
                    "type": [
                      "string",
                      "null"
                    ]
                  }
                },
                "type": "object"
              },
              {
                "type": "null"
              }
            ],
            "description": "The settings for the SMS template. Can be omitted.",
            "type": "object"
          },
          "text_body": {
            "description": "The message of the SMS.",
            "type": "string"
          }
        },
        "required": [
          "text_body"
        ],
        "type": "object"
      }
    }
  },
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
