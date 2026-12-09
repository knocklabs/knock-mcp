// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_workflow",
  "title": "Upsert a workflow",
  "description": "Create or update a workflow. For multi-step edits, prefer start_knock_agent. Call validate_workflow first to check a definition without saving it.",
  "toolset": "workflows",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "workflow_key"
    ],
    "properties": {
      "workflow_key": {
        "type": "string",
        "description": "The key of the workflow."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "force": {
        "type": "boolean",
        "description": "When set to true, forces the upsert to override existing content regardless of environment restrictions. This bypasses the development-only environment check and origin environment checks."
      },
      "commit": {
        "type": "boolean",
        "description": "Whether to commit the resource at the same time as modifying it."
      },
      "commit_message": {
        "type": "string",
        "description": "The message to commit the resource with, only used if `commit` is `true`."
      },
      "allow_empty": {
        "type": "boolean",
        "description": "When used with commit, creates a new version with identical content and commits it if there are no unpublished changes."
      },
      "workflow": {
        "type": "object",
        "description": "A workflow request for upserting a workflow.",
        "required": [
          "name",
          "steps"
        ],
        "properties": {
          "categories": {
            "description": "A list of [categories](https://docs.knock.app/concepts/workflows#workflow-categories) that the workflow belongs to.",
            "items": {
              "type": "string"
            },
            "type": "array"
          },
          "conditions": {
            "description": "A conditions object that describes one or more conditions to be met for the workflow to be executed. (optional). Full schema: call get_tool_schema with {\"tool\": \"upsert_workflow\", \"field\": \"workflow.conditions\"} before building this value.",
            "type": "object"
          },
          "description": {
            "description": "An arbitrary string attached to a workflow object. Useful for adding notes about the workflow for internal purposes. Maximum of 280 characters allowed.",
            "type": "string"
          },
          "exit_criteria": {
            "description": "Exits in-flight workflow runs when any entry matches. Each entry is a goal condition. At most five entries. Full schema: call get_tool_schema with {\"tool\": \"upsert_workflow\", \"field\": \"workflow.exit_criteria\"} before building this value.",
            "type": [
              "array",
              "null"
            ]
          },
          "name": {
            "description": "A name for the workflow. Must be at maximum 255 characters in length.",
            "type": "string"
          },
          "settings": {
            "description": "A map of workflow settings.",
            "properties": {
              "is_commercial": {
                "description": "Whether the workflow is commercial. Defaults to false.",
                "type": "boolean"
              },
              "override_preferences": {
                "description": "Whether to ignore recipient preferences for a given type of notification. If true, will send for every channel in the workflow even if the recipient has opted out of a certain kind. Defaults to false.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "steps": {
            "description": "A list of workflow step objects in the workflow. Full schema: call get_tool_schema with {\"tool\": \"upsert_workflow\", \"field\": \"workflow.steps\"} before building this value.",
            "type": "array",
            "items": {
              "type": "object"
            }
          },
          "tags": {
            "description": "Use tags to organize resources internally within your account. For example, by team or product area.",
            "items": {
              "type": "string"
            },
            "type": "array"
          },
          "trigger_data_json_schema": {
            "additionalProperties": true,
            "description": "A JSON schema for the expected structure of the workflow trigger's `data` payload (available in templates as `{{ data.field_name }}`). Used to validate trigger requests. Read more in the [docs](https://docs.knock.app/developer-tools/validating-trigger-data).",
            "type": "object"
          },
          "trigger_events": {
            "description": "Events that automatically trigger this workflow: audience triggers (a user enters an audience) or source event triggers (an event is received from an integration source). All entries must share the same `type`. Omit or pass an empty list for workflows triggered via the API. Full schema: call get_tool_schema with {\"tool\": \"upsert_workflow\", \"field\": \"workflow.trigger_events\"} before building this value.",
            "type": "array",
            "items": {
              "type": "object"
            }
          },
          "trigger_frequency": {
            "description": "The frequency at which the workflow should be triggered. One of: `once_per_recipient`, `once_per_recipient_per_tenant`, `every_trigger`. Defaults to `every_trigger`. Read more in [docs](https://docs.knock.app/send-notifications/triggering-workflows/overview#controlling-workflow-trigger-frequency).",
            "enum": [
              "every_trigger",
              "once_per_recipient",
              "once_per_recipient_per_tenant"
            ],
            "type": "string"
          }
        }
      }
    }
  },
  "summarizedFields": [
    "workflow.conditions",
    "workflow.exit_criteria",
    "workflow.steps",
    "workflow.trigger_events"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "workflow_key": {
        "type": "string",
        "description": "The key of the workflow."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "force": {
        "type": "boolean",
        "description": "When set to true, forces the upsert to override existing content regardless of environment restrictions. This bypasses the development-only environment check and origin environment checks."
      },
      "commit": {
        "type": "boolean",
        "description": "Whether to commit the resource at the same time as modifying it."
      },
      "commit_message": {
        "type": "string",
        "description": "The message to commit the resource with, only used if `commit` is `true`."
      },
      "allow_empty": {
        "type": "boolean",
        "description": "When used with commit, creates a new version with identical content and commits it if there are no unpublished changes."
      },
      "workflow": {
        "$ref": "#/$defs/WorkflowRequest"
      }
    },
    "required": [
      "workflow_key"
    ],
    "$defs": {
      "AudienceTrigger": {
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
      },
      "ChatChannelSettings": {
        "description": "Chat channel settings. Only used as configuration as part of a workflow channel step.",
        "properties": {
          "email_based_user_id_resolution": {
            "description": "Whether to resolve chat provider user IDs using a Knock user's email address. Only relevant for Slack channels for the time being.",
            "type": "boolean"
          },
          "link_tracking": {
            "description": "Whether to track link clicks on chat notifications.",
            "type": "boolean"
          },
          "link_tracking_uses_short_links": {
            "description": "Whether tracked chat links should use compact short URLs instead of long tracked links. Only applied when link tracking is enabled. Not used by WhatsApp, which already uses short links.",
            "type": "boolean"
          }
        },
        "type": "object"
      },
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
      "Condition": {
        "description": "A condition to be evaluated.",
        "properties": {
          "argument": {
            "description": "The argument to be evaluated. Arguments can be either static values or dynamic properties. Static values will always be JSON decoded so will support strings, lists, objects, numbers, and booleans. Dynamic values should be path expressions.",
            "type": [
              "string",
              "null"
            ]
          },
          "operator": {
            "description": "The operator to use in the evaluation of the condition.",
            "enum": [
              "equal_to",
              "not_equal_to",
              "greater_than",
              "less_than",
              "greater_than_or_equal_to",
              "less_than_or_equal_to",
              "contains",
              "not_contains",
              "contains_all",
              "not_contains_all",
              "is_timestamp_before",
              "is_timestamp_on_or_after",
              "is_timestamp_between",
              "is_between",
              "empty",
              "not_empty",
              "exists",
              "not_exists",
              "is_timestamp",
              "is_timestamp_before_now",
              "is_timestamp_on_or_after_now",
              "is_audience_member",
              "is_not_audience_member"
            ],
            "type": "string"
          },
          "variable": {
            "description": "The variable to be evaluated. Variables can be either static values or dynamic properties. Static values will always be JSON decoded so will support strings, lists, objects, numbers, and booleans. Dynamic values should be path expressions.",
            "type": "string"
          }
        },
        "required": [
          "variable",
          "operator"
        ],
        "type": "object"
      },
      "ConditionGroup": {
        "anyOf": [
          {
            "$ref": "#/$defs/ConditionGroupAllMatch"
          },
          {
            "$ref": "#/$defs/ConditionGroupAnyMatch"
          }
        ],
        "description": "A group of conditions to be evaluated.",
        "type": "object"
      },
      "ConditionGroupAllMatch": {
        "description": "A group of conditions that must all be met.",
        "properties": {
          "all": {
            "description": "A list of conditions.",
            "items": {
              "$ref": "#/$defs/Condition"
            },
            "type": "array"
          }
        },
        "type": "object"
      },
      "ConditionGroupAnyMatch": {
        "description": "A group of conditions that any must be met. Can contain nested alls.",
        "properties": {
          "any": {
            "description": "An array of conditions or nested condition groups to evaluate.",
            "items": {
              "anyOf": [
                {
                  "$ref": "#/$defs/Condition"
                },
                {
                  "$ref": "#/$defs/ConditionGroupAllMatch"
                }
              ],
              "type": "object"
            },
            "type": "array"
          }
        },
        "type": "object"
      },
      "DelayTimeWindow": {
        "description": "A time window for a delay step. Describes a single day and when the delay can resume on it.",
        "properties": {
          "day": {
            "description": "The day of the week.",
            "enum": [
              "monday",
              "tuesday",
              "wednesday",
              "thursday",
              "friday",
              "saturday",
              "sunday"
            ],
            "type": "string"
          },
          "from": {
            "description": "The time the window opens. When blank, the window is open all day.",
            "type": [
              "string",
              "null"
            ]
          },
          "type": {
            "description": "Whether the delay can resume on this day. A `closed` day does not support `from` and `until`.",
            "enum": [
              "open",
              "closed"
            ],
            "type": "string"
          },
          "until": {
            "description": "The time the window closes. When blank, the window is open until the end of the day.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "day",
          "type"
        ],
        "type": "object"
      },
      "Duration": {
        "description": "A duration of time, represented as a unit and a value.",
        "properties": {
          "unit": {
            "description": "The unit of time.",
            "enum": [
              "minutes",
              "hours",
              "days",
              "weeks",
              "months"
            ],
            "type": "string"
          },
          "value": {
            "description": "The value of the duration.",
            "type": "integer"
          }
        },
        "required": [
          "unit",
          "value"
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
      "EmailChannelSettings": {
        "description": "Email channel settings. Only used as configuration as part of a workflow channel step.",
        "properties": {
          "bcc_address": {
            "description": "The BCC address on email notifications. Supports liquid.",
            "type": [
              "string",
              "null"
            ]
          },
          "cc_address": {
            "description": "The CC address on email notifications. Supports liquid.",
            "type": [
              "string",
              "null"
            ]
          },
          "from_address": {
            "description": "The email address from which this channel will send. Supports liquid.",
            "type": [
              "string",
              "null"
            ]
          },
          "from_name": {
            "description": "The name from which this channel will send. Supports liquid.",
            "type": [
              "string",
              "null"
            ]
          },
          "json_overrides": {
            "description": "A JSON template for any custom overrides to merge into the API payload that is sent to the email provider. Supports liquid.",
            "type": [
              "string",
              "null"
            ]
          },
          "link_tracking": {
            "description": "Whether to track link clicks on email notifications.",
            "type": "boolean"
          },
          "open_tracking": {
            "description": "Whether to track opens on email notifications.",
            "type": "boolean"
          },
          "reply_to_address": {
            "description": "The Reply-to address on email notifications. Supports liquid.",
            "type": [
              "string",
              "null"
            ]
          },
          "to_address": {
            "description": "The email address to which this channel will send. Defaults to `recipient.email`. Supports liquid.",
            "type": "string"
          }
        },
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
      "ExitCriteria": {
        "description": "Exits in-flight workflow runs when any entry matches. Each entry is a goal condition. At most five entries.",
        "items": {
          "description": "A goal condition: an event plus, for a source event, optional match conditions.",
          "properties": {
            "event": {
              "anyOf": [
                {
                  "$ref": "#/$defs/GoalCompletedEvent"
                },
                {
                  "$ref": "#/$defs/ExitCriteriaIntegrationSourceEvent"
                },
                {
                  "$ref": "#/$defs/WorkflowWaitForEventAudienceEvent"
                }
              ],
              "description": "The event to track. Supports goal_completed, integration_source, and audience.",
              "type": "object"
            },
            "match_conditions": {
              "description": "Optional list of condition groups. The rule matches when any group matches, and a group matches when all of its conditions match. Only for integration_source. Must be empty for goal_completed and audience.",
              "items": {
                "$ref": "#/$defs/ConditionGroup"
              },
              "type": "array"
            }
          },
          "required": [
            "event"
          ],
          "type": "object"
        },
        "maxItems": 5,
        "type": [
          "array",
          "null"
        ]
      },
      "ExitCriteriaIntegrationSourceEvent": {
        "description": "An integration source event that exits the run.",
        "properties": {
          "event_key": {
            "description": "The name of the event.",
            "type": "string"
          },
          "event_type": {
            "description": "The type of event.",
            "enum": [
              "integration_source"
            ],
            "type": "string"
          },
          "integration_source_key": {
            "description": "The key of the integration source that emits the event.",
            "type": "string"
          },
          "recipient_path": {
            "description": "JSON path into the source event that yields the recipient user ID, for example, body.userId. For legacy sources, use the field name without prefixing body.",
            "type": "string"
          }
        },
        "required": [
          "event_type",
          "integration_source_key",
          "event_key",
          "recipient_path"
        ],
        "type": "object"
      },
      "GoalCompletedEvent": {
        "description": "The workflow's attached goal completed.",
        "properties": {
          "event_type": {
            "description": "The type of event.",
            "enum": [
              "goal_completed"
            ],
            "type": "string"
          }
        },
        "required": [
          "event_type"
        ],
        "type": "object"
      },
      "InAppFeedChannelSettings": {
        "description": "In-app feed channel settings. Only used as configuration as part of a workflow channel step.",
        "properties": {
          "link_tracking": {
            "description": "Whether to track link clicks on in-app feed notifications.",
            "type": "boolean"
          }
        },
        "type": "object"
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
      "PushChannelSettings": {
        "description": "Push channel settings. Only used as configuration as part of a workflow channel step.",
        "properties": {
          "token_deregistration": {
            "description": "Whether to deregister a push-token when a push send hard bounces. This is to prevent the same token from being used for future pushes.",
            "type": "boolean"
          }
        },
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
      "RequestTemplate": {
        "description": "A request template for a fetch function step.",
        "properties": {
          "body": {
            "description": "The body of the request. Only used for POST or PUT requests.",
            "type": [
              "string",
              "null"
            ]
          },
          "headers": {
            "description": "The headers of the request. Can be a template string or a list of key-value pairs.",
            "oneOf": [
              {
                "description": "A template string that should resolve to a JSON object representing the headers.",
                "type": "string"
              },
              {
                "description": "A list of key-value pairs for the request headers. Each object should contain key and value fields with string values.",
                "items": {
                  "properties": {
                    "key": {
                      "description": "The key of the header.",
                      "type": "string"
                    },
                    "value": {
                      "description": "The value of the header.",
                      "type": "string"
                    }
                  },
                  "required": [
                    "key",
                    "value"
                  ],
                  "type": "object"
                },
                "type": "array"
              }
            ],
            "type": "object"
          },
          "method": {
            "description": "The HTTP method of the request.",
            "enum": [
              "get",
              "post",
              "put",
              "delete",
              "patch"
            ],
            "type": "string"
          },
          "query_params": {
            "description": "The query params of the request. Can be a template string or a list of key-value pairs.",
            "oneOf": [
              {
                "description": "A template string that should resolve to a JSON object representing the query params.",
                "type": "string"
              },
              {
                "description": "A list of key-value pairs for the request query params. Each object should contain key and value fields with string values.",
                "items": {
                  "properties": {
                    "key": {
                      "description": "The key of the query param.",
                      "type": "string"
                    },
                    "value": {
                      "description": "The value of the query param.",
                      "type": "string"
                    }
                  },
                  "required": [
                    "key",
                    "value"
                  ],
                  "type": "object"
                },
                "type": "array"
              }
            ],
            "type": "object"
          },
          "url": {
            "description": "The URL of the request.",
            "type": "string"
          }
        },
        "required": [
          "url",
          "method"
        ],
        "type": "object"
      },
      "SendWindow": {
        "description": "A send window time for a notification. Describes a single day.",
        "properties": {
          "day": {
            "description": "The day of the week.",
            "enum": [
              "monday",
              "tuesday",
              "wednesday",
              "thursday",
              "friday",
              "saturday",
              "sunday"
            ],
            "type": "string"
          },
          "from": {
            "description": "The start time of the send window.",
            "type": [
              "string",
              "null"
            ]
          },
          "type": {
            "description": "The type of send window.",
            "enum": [
              "send",
              "do_not_send"
            ],
            "type": "string"
          },
          "until": {
            "description": "The end time of the send window.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "day",
          "type"
        ],
        "type": "object"
      },
      "SmsChannelSettings": {
        "description": "SMS channel settings. Only used as configuration as part of a workflow channel step.",
        "properties": {
          "link_tracking": {
            "description": "Whether to track link clicks on SMS notifications.",
            "type": "boolean"
          }
        },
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
      },
      "SourceEventTrigger": {
        "description": "A source event trigger that triggers the workflow when an event is received from an integration source. Read more in the [docs](https://docs.knock.app/integrations/sources/streams).",
        "properties": {
          "event_name": {
            "description": "The name of the event that triggers the workflow.",
            "type": "string"
          },
          "event_type": {
            "description": "The type of event. Currently only 'track' is supported.",
            "enum": [
              "track"
            ],
            "type": "string"
          },
          "integration_source_id": {
            "description": "The ID of the integration source that emits the event. One of `integration_source_id` or `integration_source_key` is required. Ignored when `integration_source_key` is also given and resolves.",
            "format": "uuid",
            "type": "string"
          },
          "integration_source_key": {
            "description": "The key of the integration source that emits the event. One of `integration_source_id` or `integration_source_key` is required. Takes precedence over `integration_source_id` when both are given. Prefer this field, since keys are portable across accounts.",
            "type": "string"
          },
          "trigger_parameters": {
            "$ref": "#/$defs/TriggerParameters"
          },
          "type": {
            "description": "The trigger event type.",
            "enum": [
              "source_event"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "event_name",
          "event_type"
        ],
        "type": "object"
      },
      "TriggerParameters": {
        "description": "Optional parameters to customize the triggered workflow run.",
        "properties": {
          "actor": {
            "description": "A liquid template string that will be evaluated to determine the actor.",
            "type": [
              "string",
              "null"
            ]
          },
          "cancellation_key": {
            "description": "A liquid template string that will be evaluated to determine the cancellation key.",
            "type": [
              "string",
              "null"
            ]
          },
          "data": {
            "description": "A liquid template string that will be evaluated and passed as the data payload.",
            "type": [
              "string",
              "null"
            ]
          },
          "recipients": {
            "description": "A liquid template string that will be evaluated to determine recipients.",
            "type": [
              "string",
              "null"
            ]
          },
          "tenant": {
            "description": "A liquid template string that will be evaluated to determine the tenant.",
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
      "WebhookTemplate": {
        "description": "A webhook template. By default, a webhook step will use the request settings you configured in your webhook channel. You can override this as you see fit on a per-step basis.",
        "properties": {
          "body": {
            "description": "The body of the request. Only used for POST or PUT requests.",
            "type": [
              "string",
              "null"
            ]
          },
          "headers": {
            "description": "A list of key-value pairs for the request headers. Each object should contain key and value fields with string values.",
            "items": {
              "properties": {
                "key": {
                  "description": "The key of the header.",
                  "type": "string"
                },
                "value": {
                  "description": "The value of the header.",
                  "type": "string"
                }
              },
              "required": [
                "key",
                "value"
              ],
              "type": "object"
            },
            "type": "array"
          },
          "method": {
            "description": "The HTTP method of the webhook.",
            "enum": [
              "get",
              "post",
              "put",
              "delete",
              "patch"
            ],
            "type": "string"
          },
          "query_params": {
            "description": "A list of key-value pairs for the request query params. Each object should contain key and value fields with string values.",
            "items": {
              "properties": {
                "key": {
                  "description": "The key of the query param.",
                  "type": "string"
                },
                "value": {
                  "description": "The value of the query param.",
                  "type": "string"
                }
              },
              "required": [
                "key",
                "value"
              ],
              "type": "object"
            },
            "type": "array"
          },
          "url": {
            "description": "The URL of the webhook.",
            "type": "string"
          }
        },
        "required": [
          "url",
          "method"
        ],
        "type": "object"
      },
      "WorkflowAIAgentStep": {
        "description": "An AI agent function step. Fetches data from an AI model and merges it into the workflow's `data` scope for use in later steps. Supports Liquid templating in the prompt. Read more in the [docs](https://docs.knock.app/designing-workflows/ai-agent-function).",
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
            "description": "The settings for the AI agent step.",
            "properties": {
              "halt_on_error": {
                "description": "Whether to halt the workflow if the AI fetch fails.",
                "type": [
                  "boolean",
                  "null"
                ]
              },
              "model": {
                "description": "The AI model to use in `provider:model` format.",
                "enum": [
                  "anthropic:claude-haiku-4-5",
                  "anthropic:claude-sonnet-5",
                  "anthropic:claude-opus-5",
                  "anthropic:claude-sonnet-4-5",
                  "anthropic:claude-sonnet-4-6",
                  "anthropic:claude-opus-4-5",
                  "anthropic:claude-opus-4-6",
                  "openai:gpt-5.6-sol",
                  "openai:gpt-5.6-terra",
                  "openai:gpt-5.6-luna",
                  "openai:gpt-5.2-chat-latest",
                  "openai:gpt-5.2",
                  "openai:gpt-5.2-pro"
                ],
                "type": "string"
              },
              "request_prompt": {
                "description": "The prompt template for the AI request. Supports Liquid templating.",
                "type": "string"
              },
              "response_schema": {
                "description": "A JSON schema string for structured output. Required when `response_type` is `json`. Must not be set when `response_type` is `text`.",
                "type": [
                  "string",
                  "null"
                ]
              },
              "response_type": {
                "description": "The type of response to expect from the AI model.",
                "enum": [
                  "text",
                  "json"
                ],
                "type": "string"
              },
              "web_search_enabled": {
                "description": "Whether to enable web search for the AI request.",
                "type": [
                  "boolean",
                  "null"
                ]
              }
            },
            "required": [
              "model",
              "response_type",
              "request_prompt"
            ],
            "type": "object"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "ai_agent"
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
      },
      "WorkflowBatchStep": {
        "description": "A batch function step. Read more in the [docs](https://docs.knock.app/designing-workflows/batch-function).",
        "properties": {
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
            "description": "The settings for the batch step.",
            "properties": {
              "batch_execution_mode": {
                "description": "The execution mode of the batch step. One of: `accumulate` or `flush_leading`. When set to `flush_leading`, the first item in the batch will be executed immediately, and the rest will be batched. See [these docs](https://docs.knock.app/designing-workflows/batch-function#immediately-flushing-the-first-item-in-a-batch) for more information.",
                "enum": [
                  "accumulate",
                  "flush_leading",
                  null
                ],
                "type": [
                  "string",
                  "null"
                ]
              },
              "batch_items_max_limit": {
                "description": "The maximum number of batch items allowed in a batch. Between: 2 and 1000.",
                "type": [
                  "integer",
                  "null"
                ]
              },
              "batch_items_render_limit": {
                "description": "The maximum number of batch items allowed to be rendered into a template. Between: 1 and 100. Defaults to 10.",
                "type": [
                  "integer",
                  "null"
                ]
              },
              "batch_key": {
                "description": "The data property to use to batch notifications per recipient.",
                "type": [
                  "string",
                  "null"
                ]
              },
              "batch_order": {
                "description": "The order describing whether to return the first or last ten batch items in the activities variable. One of: `asc` or `desc`.",
                "enum": [
                  "asc",
                  "desc",
                  null
                ],
                "type": [
                  "string",
                  "null"
                ]
              },
              "batch_until_field_path": {
                "description": "The data path to resolve the batch window. The resolved value must be an ISO-8601 timestamp 90 days or less from when the batch opens.",
                "type": [
                  "string",
                  "null"
                ]
              },
              "batch_window": {
                "anyOf": [
                  {
                    "$ref": "#/$defs/Duration"
                  },
                  {
                    "type": "null"
                  }
                ],
                "description": "The window of time to collect events in the batch. Must be 90 days or less.",
                "type": "object"
              },
              "batch_window_extension_limit": {
                "anyOf": [
                  {
                    "$ref": "#/$defs/Duration"
                  },
                  {
                    "type": "null"
                  }
                ],
                "description": "A duration object that describes the maximum duration a batch window can be extended to from opening when using a [sliding batch window](https://docs.knock.app/designing-workflows/batch-function#using-a-sliding-batch-window). Must be 90 days or less.",
                "type": "object"
              },
              "batch_window_type": {
                "description": "The type of the batch window used. One of: `fixed` or `sliding`.",
                "enum": [
                  "fixed",
                  "sliding",
                  null
                ],
                "type": [
                  "string",
                  "null"
                ]
              },
              "workflow_version_mode": {
                "description": "Whether the batch is pinned to the opening workflow version or continues on the latest compatible version. One of: `pinned` or `latest`. New batch steps default to `latest`. Configs that omit the field hydrate as `pinned`. When set to `latest`, compatible triggers share a cross-version batch and resume on the latest published workflow after close.",
                "enum": [
                  "pinned",
                  "latest",
                  null
                ],
                "type": [
                  "string",
                  "null"
                ]
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "batch"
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
      },
      "WorkflowBranchStep": {
        "description": "A branch function step. Read more in the [docs](https://docs.knock.app/designing-workflows/branch-function).",
        "properties": {
          "branches": {
            "description": "A list of workflow branches to be evaluated.",
            "items": {
              "description": "A branch in a branch step.",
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
                  "description": "A set of conditions to be evaluated for this branch.",
                  "type": "object"
                },
                "name": {
                  "description": "The name of the branch.",
                  "type": "string"
                },
                "steps": {
                  "description": "A list of steps that will be executed if the branch is chosen.",
                  "items": {
                    "$ref": "#/$defs/WorkflowStep"
                  },
                  "type": "array"
                },
                "terminates": {
                  "description": "If the workflow should halt at the end of the branch. Defaults to false if not provided.",
                  "type": "boolean"
                }
              },
              "type": "object"
            },
            "type": "array"
          },
          "description": {
            "description": "An arbitrary string attached to a workflow step. Useful for adding notes about the workflow for internal purposes.",
            "type": "string"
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
          "type": {
            "description": "The type of step.",
            "enum": [
              "branch"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "ref",
          "branches"
        ],
        "type": "object"
      },
      "WorkflowChatStep": {
        "description": "A chat step within a workflow. Read more in the [docs](https://docs.knock.app/designing-workflows/channel-step).",
        "properties": {
          "channel_group_key": {
            "description": "The key of the channel group to which the channel step will be sending a notification. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_key": {
            "description": "The key of a specific configured channel instance (e.g., 'knock-email', 'postmark', 'sendgrid-marketing') to send the notification through. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_overrides": {
            "anyOf": [
              {
                "$ref": "#/$defs/ChatChannelSettings"
              },
              {
                "type": "null"
              }
            ],
            "description": "A map of channel overrides for the channel step.",
            "type": "object"
          },
          "channel_type": {
            "description": "The type of the channel step. Always `chat` for chat steps.",
            "enum": [
              "chat"
            ],
            "type": "string"
          },
          "conditions": {
            "anyOf": [
              {
                "$ref": "#/$defs/ConditionGroup"
              },
              {
                "type": "null"
              }
            ],
            "description": "A set of conditions to be evaluated for this channel step.",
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
          "send_windows": {
            "description": "A list of send window objects. Must include one send window object per day of the week.",
            "items": {
              "$ref": "#/$defs/SendWindow"
            },
            "type": [
              "array",
              "null"
            ]
          },
          "template": {
            "$ref": "#/$defs/ChatTemplate"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "channel"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "ref",
          "template"
        ],
        "type": "object"
      },
      "WorkflowDelayStep": {
        "description": "A delay function step. Read more in the [docs](https://docs.knock.app/designing-workflows/delay-function).",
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
            "description": "A set of conditions to be evaluated for this delay step.",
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
            "description": "The settings for the delay step. Set `delay_for` for a fixed delay, `delay_until_field_path` for a dynamic delay, both for a relative delay, or `delay_until_time_windows` to wait until a weekly schedule is open.",
            "properties": {
              "delay_for": {
                "anyOf": [
                  {
                    "$ref": "#/$defs/Duration"
                  },
                  {
                    "type": "null"
                  }
                ],
                "description": "A duration object that describes how long to wait before proceeding to the next step. Must be 365 days or less.",
                "type": "object"
              },
              "delay_until_field_path": {
                "description": "When set will use the path to resolve the delay into a timestamp from the property referenced. The resolved timestamp must be 365 days or less from when the step runs.",
                "type": "string"
              },
              "delay_until_time_windows": {
                "description": "A weekly schedule of when the delay can resume. Must include one window per day, and at least one day must be open. Cannot be combined with `delay_for` or `delay_until_field_path`.",
                "items": {
                  "$ref": "#/$defs/DelayTimeWindow"
                },
                "type": [
                  "array",
                  "null"
                ]
              },
              "workflow_version_mode": {
                "description": "Whether the delay is pinned to the opening workflow version or continues on the latest compatible version when the delay elapses. One of: `pinned` or `latest`. New delay steps default to `latest`. Configs that omit the field hydrate as `pinned`.",
                "enum": [
                  "pinned",
                  "latest",
                  null
                ],
                "type": [
                  "string",
                  "null"
                ]
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "delay"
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
      },
      "WorkflowEmailStep": {
        "description": "An email step within a workflow. Read more in the [docs](https://docs.knock.app/designing-workflows/channel-step).",
        "properties": {
          "channel_group_key": {
            "description": "The key of the channel group to which the channel step will be sending a notification. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_key": {
            "description": "The key of a specific configured channel instance (e.g., 'knock-email', 'postmark', 'sendgrid-marketing') to send the notification through. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_overrides": {
            "anyOf": [
              {
                "$ref": "#/$defs/EmailChannelSettings"
              },
              {
                "type": "null"
              }
            ],
            "description": "A map of channel overrides for the channel step.",
            "type": "object"
          },
          "channel_type": {
            "description": "The category of channel for this step. Always `email` for email steps. This identifies the type of notification (email, sms, push, etc.) while `channel_key` specifies which configured provider instance to use.",
            "enum": [
              "email"
            ],
            "type": "string"
          },
          "conditions": {
            "anyOf": [
              {
                "$ref": "#/$defs/ConditionGroup"
              },
              {
                "type": "null"
              }
            ],
            "description": "A set of conditions to be evaluated for this channel step.",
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
          "send_windows": {
            "description": "A list of send window objects. Must include one send window object per day of the week.",
            "items": {
              "$ref": "#/$defs/SendWindow"
            },
            "type": [
              "array",
              "null"
            ]
          },
          "template": {
            "$ref": "#/$defs/EmailTemplate"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "channel"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "ref",
          "template"
        ],
        "type": "object"
      },
      "WorkflowFetchStep": {
        "description": "A fetch function step. Retrieves data from an external source and merges it into the workflow's `data` scope for use in later steps. Read more in the [docs](https://docs.knock.app/designing-workflows/fetch-function).",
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
            "$ref": "#/$defs/RequestTemplate"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "http_fetch"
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
      },
      "WorkflowInAppFeedStep": {
        "description": "An in-app feed step within a workflow. Read more in the [docs](https://docs.knock.app/designing-workflows/channel-step).",
        "properties": {
          "channel_group_key": {
            "description": "The key of the channel group to which the channel step will be sending a notification. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_key": {
            "description": "The key of a specific configured channel instance (e.g., 'knock-email', 'postmark', 'sendgrid-marketing') to send the notification through. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_overrides": {
            "anyOf": [
              {
                "$ref": "#/$defs/InAppFeedChannelSettings"
              },
              {
                "type": "null"
              }
            ],
            "description": "A map of channel overrides for the channel step.",
            "type": "object"
          },
          "channel_type": {
            "description": "The type of the channel step. Always `in_app_feed` for in-app feed steps.",
            "enum": [
              "in_app_feed"
            ],
            "type": "string"
          },
          "conditions": {
            "anyOf": [
              {
                "$ref": "#/$defs/ConditionGroup"
              },
              {
                "type": "null"
              }
            ],
            "description": "A set of conditions to be evaluated for this channel step.",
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
          "send_windows": {
            "description": "A list of send window objects. Must include one send window object per day of the week.",
            "items": {
              "$ref": "#/$defs/SendWindow"
            },
            "type": [
              "array",
              "null"
            ]
          },
          "template": {
            "$ref": "#/$defs/InAppFeedTemplate"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "channel"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "ref",
          "template"
        ],
        "type": "object"
      },
      "WorkflowInAppGuideStep": {
        "description": "An in-app guide step within a workflow. References a guide that will be shown to recipients who execute this step. Read more in the [docs](https://docs.knock.app/designing-workflows/channel-step).",
        "properties": {
          "channel_group_key": {
            "description": "The key of the channel group to which the channel step will be sending a notification. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_key": {
            "description": "The key of a specific configured channel instance (e.g., 'knock-email', 'postmark', 'sendgrid-marketing') to send the notification through. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_type": {
            "description": "The type of the channel step. Always `in_app_guide` for in-app guide steps.",
            "enum": [
              "in_app_guide"
            ],
            "type": "string"
          },
          "conditions": {
            "anyOf": [
              {
                "$ref": "#/$defs/ConditionGroup"
              },
              {
                "type": "null"
              }
            ],
            "description": "A set of conditions to be evaluated for this channel step.",
            "type": "object"
          },
          "description": {
            "description": "An arbitrary string attached to a workflow step. Useful for adding notes about the workflow for internal purposes.",
            "type": [
              "string",
              "null"
            ]
          },
          "guide_key": {
            "description": "The key of the guide to reference. When a recipient executes this step they are added to the managed audience that backs the guide's workflow-derived targeting.",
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
          "send_windows": {
            "description": "A list of send window objects. Must include one send window object per day of the week.",
            "items": {
              "$ref": "#/$defs/SendWindow"
            },
            "type": [
              "array",
              "null"
            ]
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "channel"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "ref",
          "channel_type"
        ],
        "type": "object"
      },
      "WorkflowPushStep": {
        "description": "A push step within a workflow. Read more in the [docs](https://docs.knock.app/designing-workflows/channel-step).",
        "properties": {
          "channel_group_key": {
            "description": "The key of the channel group to which the channel step will be sending a notification. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_key": {
            "description": "The key of a specific configured channel instance (e.g., 'knock-email', 'postmark', 'sendgrid-marketing') to send the notification through. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_overrides": {
            "anyOf": [
              {
                "$ref": "#/$defs/PushChannelSettings"
              },
              {
                "type": "null"
              }
            ],
            "description": "A map of channel overrides for the channel step.",
            "type": "object"
          },
          "channel_type": {
            "description": "The type of the channel step. Always `push` for push steps.",
            "enum": [
              "push"
            ],
            "type": "string"
          },
          "conditions": {
            "anyOf": [
              {
                "$ref": "#/$defs/ConditionGroup"
              },
              {
                "type": "null"
              }
            ],
            "description": "A set of conditions to be evaluated for this channel step.",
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
          "send_windows": {
            "description": "A list of send window objects. Must include one send window object per day of the week.",
            "items": {
              "$ref": "#/$defs/SendWindow"
            },
            "type": [
              "array",
              "null"
            ]
          },
          "template": {
            "$ref": "#/$defs/PushTemplate"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "channel"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "ref",
          "template"
        ],
        "type": "object"
      },
      "WorkflowRandomCohortStep": {
        "description": "An experiment step. Deterministically assigns recipients to percentage-based cohorts for A/B testing and experimentation.",
        "properties": {
          "cohort_branches": {
            "description": "A list of cohort branches. Must have between 2 and 10 branches, and percentages must sum to 100.",
            "items": {
              "$ref": "#/$defs/WorkflowRandomCohortStepBranch"
            },
            "type": "array"
          },
          "cohort_key": {
            "description": "The key used to deterministically assign recipients to cohorts. Defaults to the recipient ID if not provided.",
            "type": [
              "string",
              "null"
            ]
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
          "type": {
            "description": "The type of step.",
            "enum": [
              "random_cohort"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "ref",
          "cohort_branches"
        ],
        "type": "object"
      },
      "WorkflowRandomCohortStepBranch": {
        "description": "A cohort branch in an experiment step.",
        "properties": {
          "name": {
            "description": "The name of the cohort branch.",
            "type": "string"
          },
          "percentage": {
            "description": "The percentage of recipients to assign to this cohort. Must be between 0 and 100 with at most 1 decimal place. All branch percentages must sum to 100. Sent as a number in requests; returned as a decimal string in responses (e.g. \"50\", \"33.3\").",
            "type": "string"
          },
          "steps": {
            "description": "A list of steps that will be executed for recipients assigned to this cohort.",
            "items": {
              "$ref": "#/$defs/WorkflowStep"
            },
            "type": "array"
          },
          "terminates": {
            "description": "If the workflow should halt at the end of the branch. Defaults to false if not provided.",
            "type": "boolean"
          }
        },
        "required": [
          "percentage"
        ],
        "type": "object"
      },
      "WorkflowRequest": {
        "description": "A workflow request for upserting a workflow.",
        "properties": {
          "categories": {
            "description": "A list of [categories](https://docs.knock.app/concepts/workflows#workflow-categories) that the workflow belongs to.",
            "items": {
              "type": "string"
            },
            "type": "array"
          },
          "conditions": {
            "anyOf": [
              {
                "$ref": "#/$defs/ConditionGroup"
              },
              {
                "type": "null"
              }
            ],
            "description": "A conditions object that describes one or more conditions to be met for the workflow to be executed. (optional).",
            "type": "object"
          },
          "description": {
            "description": "An arbitrary string attached to a workflow object. Useful for adding notes about the workflow for internal purposes. Maximum of 280 characters allowed.",
            "type": "string"
          },
          "exit_criteria": {
            "$ref": "#/$defs/ExitCriteria"
          },
          "name": {
            "description": "A name for the workflow. Must be at maximum 255 characters in length.",
            "type": "string"
          },
          "settings": {
            "description": "A map of workflow settings.",
            "properties": {
              "is_commercial": {
                "description": "Whether the workflow is commercial. Defaults to false.",
                "type": "boolean"
              },
              "override_preferences": {
                "description": "Whether to ignore recipient preferences for a given type of notification. If true, will send for every channel in the workflow even if the recipient has opted out of a certain kind. Defaults to false.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "steps": {
            "description": "A list of workflow step objects in the workflow.",
            "items": {
              "$ref": "#/$defs/WorkflowStep"
            },
            "type": "array"
          },
          "tags": {
            "description": "Use tags to organize resources internally within your account. For example, by team or product area.",
            "items": {
              "type": "string"
            },
            "type": "array"
          },
          "trigger_data_json_schema": {
            "additionalProperties": true,
            "description": "A JSON schema for the expected structure of the workflow trigger's `data` payload (available in templates as `{{ data.field_name }}`). Used to validate trigger requests. Read more in the [docs](https://docs.knock.app/developer-tools/validating-trigger-data).",
            "type": "object"
          },
          "trigger_events": {
            "description": "Events that automatically trigger this workflow: audience triggers (a user enters an audience) or source event triggers (an event is received from an integration source). All entries must share the same `type`. Omit or pass an empty list for workflows triggered via the API.",
            "items": {
              "$ref": "#/$defs/WorkflowTriggerEvents"
            },
            "type": "array"
          },
          "trigger_frequency": {
            "description": "The frequency at which the workflow should be triggered. One of: `once_per_recipient`, `once_per_recipient_per_tenant`, `every_trigger`. Defaults to `every_trigger`. Read more in [docs](https://docs.knock.app/send-notifications/triggering-workflows/overview#controlling-workflow-trigger-frequency).",
            "enum": [
              "every_trigger",
              "once_per_recipient",
              "once_per_recipient_per_tenant"
            ],
            "type": "string"
          }
        },
        "required": [
          "name",
          "steps"
        ],
        "type": "object"
      },
      "WorkflowSmsStep": {
        "description": "A SMS step within a workflow. Read more in the [docs](https://docs.knock.app/designing-workflows/channel-step).",
        "properties": {
          "channel_group_key": {
            "description": "The key of the channel group to which the channel step will be sending a notification. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_key": {
            "description": "The key of a specific configured channel instance (e.g., 'knock-email', 'postmark', 'sendgrid-marketing') to send the notification through. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_overrides": {
            "anyOf": [
              {
                "$ref": "#/$defs/SmsChannelSettings"
              },
              {
                "type": "null"
              }
            ],
            "description": "A map of channel overrides for the channel step.",
            "type": "object"
          },
          "channel_type": {
            "description": "The type of the channel step. Always `sms` for SMS steps.",
            "enum": [
              "sms"
            ],
            "type": "string"
          },
          "conditions": {
            "anyOf": [
              {
                "$ref": "#/$defs/ConditionGroup"
              },
              {
                "type": "null"
              }
            ],
            "description": "A set of conditions to be evaluated for this channel step.",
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
          "send_windows": {
            "description": "A list of send window objects. Must include one send window object per day of the week.",
            "items": {
              "$ref": "#/$defs/SendWindow"
            },
            "type": [
              "array",
              "null"
            ]
          },
          "template": {
            "$ref": "#/$defs/SmsTemplate"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "channel"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "ref",
          "template"
        ],
        "type": "object"
      },
      "WorkflowStep": {
        "anyOf": [
          {
            "$ref": "#/$defs/WorkflowWebhookStep"
          },
          {
            "$ref": "#/$defs/WorkflowInAppFeedStep"
          },
          {
            "$ref": "#/$defs/WorkflowInAppGuideStep"
          },
          {
            "$ref": "#/$defs/WorkflowChatStep"
          },
          {
            "$ref": "#/$defs/WorkflowSmsStep"
          },
          {
            "$ref": "#/$defs/WorkflowPushStep"
          },
          {
            "$ref": "#/$defs/WorkflowEmailStep"
          },
          {
            "$ref": "#/$defs/WorkflowAIAgentStep"
          },
          {
            "$ref": "#/$defs/WorkflowDelayStep"
          },
          {
            "$ref": "#/$defs/WorkflowWaitForEventStep"
          },
          {
            "$ref": "#/$defs/WorkflowBatchStep"
          },
          {
            "$ref": "#/$defs/WorkflowFetchStep"
          },
          {
            "$ref": "#/$defs/WorkflowUpdateDataStep"
          },
          {
            "$ref": "#/$defs/WorkflowUpdateObjectStep"
          },
          {
            "$ref": "#/$defs/WorkflowUpdateTenantStep"
          },
          {
            "$ref": "#/$defs/WorkflowUpdateUserStep"
          },
          {
            "$ref": "#/$defs/WorkflowThrottleStep"
          },
          {
            "$ref": "#/$defs/WorkflowBranchStep"
          },
          {
            "$ref": "#/$defs/WorkflowRandomCohortStep"
          },
          {
            "$ref": "#/$defs/WorkflowTriggerWorkflowStep"
          }
        ],
        "description": "A step within a workflow. Each workflow step, regardless of its type, share a common set of core attributes (`type`, `ref`, `name`, `description`, `conditions`).",
        "type": "object"
      },
      "WorkflowThrottleStep": {
        "description": "A throttle function step. Read more in the [docs](https://docs.knock.app/designing-workflows/throttle-function).",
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
            "description": "The settings for the throttle step.",
            "properties": {
              "throttle_key": {
                "description": "The data property to use to throttle notifications per recipient.",
                "type": [
                  "string",
                  "null"
                ]
              },
              "throttle_limit": {
                "description": "The maximum number of workflows to allow within the duration window. Defaults to 1.",
                "type": [
                  "integer",
                  "null"
                ]
              },
              "throttle_window": {
                "anyOf": [
                  {
                    "$ref": "#/$defs/Duration"
                  },
                  {
                    "type": "null"
                  }
                ],
                "description": "The duration of the throttle window.",
                "type": [
                  "object",
                  "null"
                ]
              },
              "throttle_window_field_path": {
                "description": "The data path to resolve a dynamic throttle window. The resolved value must be an ISO-8601 timestamp. See more in the [docs](https://docs.knock.app/designing-workflows/throttle-function#set-a-dynamic-throttle-window).",
                "type": [
                  "string",
                  "null"
                ]
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "throttle"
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
      },
      "WorkflowTriggerEvents": {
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
      },
      "WorkflowTriggerWorkflowStep": {
        "description": "A workflow trigger function step. Read more in the [docs](https://docs.knock.app/designing-workflows/trigger-workflow-function).",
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
            "description": "A set of conditions to be evaluated for this trigger workflow step.",
            "type": "object"
          },
          "description": {
            "description": "A description for the workflow step.",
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
            "description": "The settings for the workflow trigger workflow step.",
            "properties": {
              "actor": {
                "description": "The actor to trigger the workflow with. Supports liquid.",
                "type": "string"
              },
              "cancellation_key": {
                "description": "The cancellation key to trigger the workflow with. Supports liquid.",
                "type": "string"
              },
              "data": {
                "description": "The data to be supplied to the workflow. Supports liquid.",
                "type": "string"
              },
              "recipients": {
                "description": "The recipients or recipient to trigger the workflow for. Supports liquid.",
                "type": "string"
              },
              "tenant": {
                "description": "The tenant to trigger the workflow with. Supports liquid.",
                "type": "string"
              },
              "workflow_key": {
                "description": "The key of the workflow to trigger. Supports liquid.",
                "type": "string"
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "trigger_workflow"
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
      },
      "WorkflowUpdateDataStep": {
        "description": "An update data function step. Merges data into the workflow's `data` scope for use in subsequent steps.",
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
            "description": "The settings for the update data step.",
            "properties": {
              "data": {
                "description": "A JSON string or Liquid template that evaluates to the data to merge into the workflow's data scope.",
                "type": "string"
              }
            },
            "required": [
              "data"
            ],
            "type": "object"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "update_data"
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
      },
      "WorkflowUpdateObjectStep": {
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
      },
      "WorkflowUpdateTenantStep": {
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
      },
      "WorkflowUpdateUserStep": {
        "description": "An update user step. Updates properties of a specific user referenced in the workflow.",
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
            "description": "The settings for the update user step.",
            "properties": {
              "recipient_gid": {
                "description": "The global identifier (GID) of the user to update. Required when recipient_mode is 'reference'. Format: gid://Object/$users/{id}",
                "type": [
                  "string",
                  "null"
                ]
              },
              "recipient_mode": {
                "description": "The recipient mode determining how the user is selected. 'current' uses the workflow's current user. 'reference' uses a specific user ID.",
                "enum": [
                  "current",
                  "reference"
                ],
                "type": "string"
              },
              "update_properties": {
                "description": "A JSON string or Liquid template that evaluates to the properties to update on the user.",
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
              "update_user"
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
      },
      "WorkflowWaitForEventAudienceEvent": {
        "description": "An audience membership event to wait for when a recipient enters or exits an audience.",
        "properties": {
          "audience_key": {
            "description": "The key of the audience to wait for membership changes.",
            "type": "string"
          },
          "event_key": {
            "description": "The audience membership transition to wait for.",
            "enum": [
              "enter",
              "exit"
            ],
            "type": "string"
          },
          "event_type": {
            "description": "The type of event to wait for.",
            "enum": [
              "audience"
            ],
            "type": "string"
          }
        },
        "required": [
          "event_type",
          "event_key",
          "audience_key"
        ],
        "type": "object"
      },
      "WorkflowWaitForEventIntegrationSourceEvent": {
        "description": "An integration source event to wait for.",
        "properties": {
          "event_key": {
            "description": "The name of the event to wait for.",
            "type": "string"
          },
          "event_type": {
            "description": "The type of event to wait for.",
            "enum": [
              "integration_source"
            ],
            "type": "string"
          },
          "integration_source_key": {
            "description": "The key of the integration source that emits the event to wait for.",
            "type": "string"
          },
          "recipient_path": {
            "description": "JSON path into the source event that yields the recipient user ID, for example, body.userId. For legacy sources, use the field name without prefixing body. When omitted, a default will be automatically set.",
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "event_type",
          "integration_source_key",
          "event_key"
        ],
        "type": "object"
      },
      "WorkflowWaitForEventMessageEvent": {
        "description": "A message event to wait for from a message source.",
        "properties": {
          "event_key": {
            "description": "The message lifecycle event to wait for.",
            "enum": [
              "created",
              "queued",
              "sent",
              "not_sent",
              "delivered",
              "delivery_attempted",
              "undelivered",
              "bounced",
              "complaint",
              "read",
              "unread",
              "seen",
              "unseen",
              "archived",
              "unarchived",
              "interacted",
              "link_clicked"
            ],
            "type": "string"
          },
          "event_type": {
            "description": "The type of event to wait for.",
            "enum": [
              "message"
            ],
            "type": "string"
          },
          "source_key": {
            "description": "The key of the message source to scope the wait to.",
            "type": "string"
          },
          "source_type": {
            "description": "The type of message source to scope the wait to.",
            "enum": [
              "workflow",
              "broadcast",
              "guide"
            ],
            "type": "string"
          }
        },
        "required": [
          "event_type",
          "event_key",
          "source_type",
          "source_key"
        ],
        "type": "object"
      },
      "WorkflowWaitForEventRecipientEvent": {
        "description": "A recipient updated event to wait for from the workflow recipient.",
        "properties": {
          "event_key": {
            "description": "Recipient lifecycle event to wait for. Always \"updated\" today.",
            "enum": [
              "updated"
            ],
            "type": "string"
          },
          "event_type": {
            "description": "The type of event to wait for.",
            "enum": [
              "recipient"
            ],
            "type": "string"
          }
        },
        "required": [
          "event_type"
        ],
        "type": "object"
      },
      "WorkflowWaitForEventStep": {
        "description": "A wait for event function step that pauses a workflow until a matching event is received.",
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
            "description": "The settings for the wait for event step. When `event.event_type` is `message` or `workflow`, `match_conditions` is required.",
            "oneOf": [
              {
                "description": "Settings for waiting on an integration source event.",
                "properties": {
                  "event": {
                    "$ref": "#/$defs/WorkflowWaitForEventIntegrationSourceEvent"
                  },
                  "expires_after": {
                    "anyOf": [
                      {
                        "$ref": "#/$defs/Duration"
                      },
                      {
                        "type": "null"
                      }
                    ],
                    "description": "A duration object that describes how long to wait for a matching event before timing out.",
                    "type": "object"
                  },
                  "match_conditions": {
                    "description": "A list of condition groups the incoming event must match to resolve the wait.",
                    "items": {
                      "properties": {
                        "conditions": {
                          "description": "A list of conditions.",
                          "items": {
                            "$ref": "#/$defs/Condition"
                          },
                          "type": "array"
                        },
                        "operator": {
                          "description": "The operator used to join the conditions in the group.",
                          "enum": [
                            "and"
                          ],
                          "type": "string"
                        }
                      },
                      "type": "object"
                    },
                    "type": "array"
                  },
                  "on_match": {
                    "description": "The action to take when a matching event is received.",
                    "enum": [
                      "continue",
                      "halt"
                    ],
                    "type": "string"
                  },
                  "on_timeout": {
                    "description": "The action to take when the wait expires before a match.",
                    "enum": [
                      "continue",
                      "halt"
                    ],
                    "type": "string"
                  }
                },
                "required": [
                  "event"
                ],
                "type": "object"
              },
              {
                "description": "Settings for waiting on a message event.",
                "properties": {
                  "event": {
                    "$ref": "#/$defs/WorkflowWaitForEventMessageEvent"
                  },
                  "expires_after": {
                    "anyOf": [
                      {
                        "$ref": "#/$defs/Duration"
                      },
                      {
                        "type": "null"
                      }
                    ],
                    "description": "A duration object that describes how long to wait for a matching event before timing out.",
                    "type": "object"
                  },
                  "match_conditions": {
                    "description": "Required when waiting for a message event. A list of condition groups the incoming event must match to resolve the wait.",
                    "items": {
                      "properties": {
                        "conditions": {
                          "description": "A list of conditions.",
                          "items": {
                            "$ref": "#/$defs/Condition"
                          },
                          "type": "array"
                        },
                        "operator": {
                          "description": "The operator used to join the conditions in the group.",
                          "enum": [
                            "and"
                          ],
                          "type": "string"
                        }
                      },
                      "type": "object"
                    },
                    "minItems": 1,
                    "type": "array"
                  },
                  "on_match": {
                    "description": "The action to take when a matching event is received.",
                    "enum": [
                      "continue",
                      "halt"
                    ],
                    "type": "string"
                  },
                  "on_timeout": {
                    "description": "The action to take when the wait expires before a match.",
                    "enum": [
                      "continue",
                      "halt"
                    ],
                    "type": "string"
                  }
                },
                "required": [
                  "event",
                  "match_conditions"
                ],
                "type": "object"
              },
              {
                "description": "Settings for waiting on a workflow event.",
                "properties": {
                  "event": {
                    "$ref": "#/$defs/WorkflowWaitForEventWorkflowEvent"
                  },
                  "expires_after": {
                    "anyOf": [
                      {
                        "$ref": "#/$defs/Duration"
                      },
                      {
                        "type": "null"
                      }
                    ],
                    "description": "A duration object that describes how long to wait for a matching event before timing out.",
                    "type": "object"
                  },
                  "match_conditions": {
                    "description": "Required when waiting for a workflow event. A list of condition groups the incoming event must match to resolve the wait.",
                    "items": {
                      "properties": {
                        "conditions": {
                          "description": "A list of conditions.",
                          "items": {
                            "$ref": "#/$defs/Condition"
                          },
                          "type": "array"
                        },
                        "operator": {
                          "description": "The operator used to join the conditions in the group.",
                          "enum": [
                            "and"
                          ],
                          "type": "string"
                        }
                      },
                      "type": "object"
                    },
                    "minItems": 1,
                    "type": "array"
                  },
                  "on_match": {
                    "description": "The action to take when a matching event is received.",
                    "enum": [
                      "continue",
                      "halt"
                    ],
                    "type": "string"
                  },
                  "on_timeout": {
                    "description": "The action to take when the wait expires before a match.",
                    "enum": [
                      "continue",
                      "halt"
                    ],
                    "type": "string"
                  }
                },
                "required": [
                  "event",
                  "match_conditions"
                ],
                "type": "object"
              },
              {
                "description": "Settings for waiting on an audience membership event.",
                "properties": {
                  "event": {
                    "$ref": "#/$defs/WorkflowWaitForEventAudienceEvent"
                  },
                  "expires_after": {
                    "anyOf": [
                      {
                        "$ref": "#/$defs/Duration"
                      },
                      {
                        "type": "null"
                      }
                    ],
                    "description": "A duration object that describes how long to wait for a matching event before timing out.",
                    "type": "object"
                  },
                  "match_conditions": {
                    "description": "A list of condition groups the incoming event must match to resolve the wait.",
                    "items": {
                      "properties": {
                        "conditions": {
                          "description": "A list of conditions.",
                          "items": {
                            "$ref": "#/$defs/Condition"
                          },
                          "type": "array"
                        },
                        "operator": {
                          "description": "The operator used to join the conditions in the group.",
                          "enum": [
                            "and"
                          ],
                          "type": "string"
                        }
                      },
                      "type": "object"
                    },
                    "type": "array"
                  },
                  "on_match": {
                    "description": "The action to take when a matching event is received.",
                    "enum": [
                      "continue",
                      "halt"
                    ],
                    "type": "string"
                  },
                  "on_timeout": {
                    "description": "The action to take when the wait expires before a match.",
                    "enum": [
                      "continue",
                      "halt"
                    ],
                    "type": "string"
                  }
                },
                "required": [
                  "event"
                ],
                "type": "object"
              },
              {
                "description": "Settings for waiting on a recipient change event.",
                "properties": {
                  "event": {
                    "$ref": "#/$defs/WorkflowWaitForEventRecipientEvent"
                  },
                  "expires_after": {
                    "anyOf": [
                      {
                        "$ref": "#/$defs/Duration"
                      },
                      {
                        "type": "null"
                      }
                    ],
                    "description": "A duration object that describes how long to wait for a matching event before timing out.",
                    "type": "object"
                  },
                  "match_conditions": {
                    "description": "A list of condition groups the incoming event must match to resolve the wait.",
                    "items": {
                      "properties": {
                        "conditions": {
                          "description": "A list of conditions.",
                          "items": {
                            "$ref": "#/$defs/Condition"
                          },
                          "type": "array"
                        },
                        "operator": {
                          "description": "The operator used to join the conditions in the group.",
                          "enum": [
                            "and"
                          ],
                          "type": "string"
                        }
                      },
                      "type": "object"
                    },
                    "type": "array"
                  },
                  "on_match": {
                    "description": "The action to take when a matching event is received.",
                    "enum": [
                      "continue",
                      "halt"
                    ],
                    "type": "string"
                  },
                  "on_timeout": {
                    "description": "The action to take when the wait expires before a match.",
                    "enum": [
                      "continue",
                      "halt"
                    ],
                    "type": "string"
                  }
                },
                "required": [
                  "event"
                ],
                "type": "object"
              }
            ]
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "wait_for_event"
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
      },
      "WorkflowWaitForEventWorkflowEvent": {
        "description": "A workflow lifecycle event to wait for from a child workflow run for the same recipient.",
        "properties": {
          "event_key": {
            "description": "The workflow lifecycle event to wait for.",
            "enum": [
              "started",
              "completed"
            ],
            "type": "string"
          },
          "event_type": {
            "description": "The type of event to wait for.",
            "enum": [
              "workflow"
            ],
            "type": "string"
          },
          "source_key": {
            "description": "The key of the workflow whose lifecycle event should match this wait.",
            "type": "string"
          }
        },
        "required": [
          "event_type",
          "event_key",
          "source_key"
        ],
        "type": "object"
      },
      "WorkflowWebhookStep": {
        "description": "A webhook step within a workflow to send an HTTP request to a generic channel. Read more in the [docs](https://docs.knock.app/designing-workflows/channel-step).",
        "properties": {
          "channel_group_key": {
            "description": "The key of the channel group to which the channel step will be sending a notification. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_key": {
            "description": "The key of a specific configured channel instance (e.g., 'knock-email', 'postmark', 'sendgrid-marketing') to send the notification through. Either `channel_key` or `channel_group_key` must be provided, but not both.",
            "type": [
              "string",
              "null"
            ]
          },
          "channel_type": {
            "description": "The type of the channel step. Always `http` for webhook steps.",
            "enum": [
              "http"
            ],
            "type": "string"
          },
          "conditions": {
            "anyOf": [
              {
                "$ref": "#/$defs/ConditionGroup"
              },
              {
                "type": "null"
              }
            ],
            "description": "A set of conditions to be evaluated for this channel step.",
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
          "send_windows": {
            "description": "A list of send window objects. Must include one send window object per day of the week.",
            "items": {
              "$ref": "#/$defs/SendWindow"
            },
            "type": [
              "array",
              "null"
            ]
          },
          "template": {
            "$ref": "#/$defs/WebhookTemplate"
          },
          "type": {
            "description": "The type of the workflow step.",
            "enum": [
              "channel"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "ref",
          "template"
        ],
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "upsertWorkflow",
    "method": "PUT",
    "path": "/v1/workflows/{workflow_key}",
    "args": {
      "path": [
        "workflow_key"
      ],
      "query": [
        "environment",
        "branch",
        "force",
        "commit",
        "commit_message",
        "allow_empty"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "workflow"
        ]
      }
    }
  }
};

export default tool;
