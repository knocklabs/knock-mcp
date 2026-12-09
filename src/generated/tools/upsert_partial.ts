// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_partial",
  "title": "Upsert a partial",
  "description": "Updates a partial of a given key, or creates a new one if it does not yet exist.\n\nThe write targets the environment in the request. Accounts that allow writes in\nevery environment can create and update in that environment. Pass force to\nwrite outside the request's origin environment. When writes are limited to\ndevelopment, this endpoint accepts the development environment unless force\nis set.",
  "toolset": "templates",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "partial_key"
    ],
    "properties": {
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "branch": {
        "type": "string",
        "description": "The slug of a branch to use. When `environment` is omitted, the branch is resolved from Development after the account default is injected. When `environment` is supplied, it must be `\"development\"`."
      },
      "partial_key": {
        "type": "string",
        "description": "The key of the partial to upsert."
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
      "partial": {
        "type": "object",
        "description": "A partial object with attributes to update or create a partial.",
        "required": [
          "type",
          "name",
          "content"
        ],
        "properties": {
          "content": {
            "description": "The partial content.",
            "type": "string"
          },
          "description": {
            "description": "An arbitrary string attached to a partial object. Useful for adding notes about the partial for internal purposes. Maximum of 280 characters allowed.",
            "type": "string"
          },
          "icon_name": {
            "description": "The name of the icon to be used in the visual editor.",
            "type": "string"
          },
          "input_schema": {
            "description": "The field types available for the partial. Full schema: call get_tool_schema with {\"tool\": \"upsert_partial\", \"field\": \"partial.input_schema\"} before building this value.",
            "type": "array",
            "items": {
              "type": "object"
            }
          },
          "name": {
            "description": "A name for the partial. Must be at maximum 255 characters in length.",
            "type": "string"
          },
          "type": {
            "description": "The partial type. One of 'html', 'json', 'markdown', 'text'.",
            "enum": [
              "html",
              "text",
              "json",
              "markdown"
            ],
            "type": "string"
          },
          "visual_block_enabled": {
            "description": "Indicates whether the partial can be used in the visual editor. Only applies to HTML partials.",
            "type": "boolean"
          }
        }
      }
    }
  },
  "summarizedFields": [
    "partial.input_schema"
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
      "partial_key": {
        "type": "string",
        "description": "The key of the partial to upsert."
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
      "partial": {
        "$ref": "#/$defs/PartialRequest"
      }
    },
    "required": [
      "partial_key"
    ],
    "$defs": {
      "MessageTypeBooleanField": {
        "description": "A boolean field used in a message type.",
        "properties": {
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the boolean field.",
            "properties": {
              "default": {
                "description": "The default value of the boolean field.",
                "type": "boolean"
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "boolean"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "key",
          "label"
        ],
        "type": "object"
      },
      "MessageTypeButtonField": {
        "description": "A button field used in a message type.",
        "properties": {
          "action": {
            "$ref": "#/$defs/MessageTypeTextField"
          },
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the button field.",
            "properties": {
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "text": {
            "$ref": "#/$defs/MessageTypeTextField"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "button"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "key",
          "label",
          "text",
          "action"
        ],
        "type": "object"
      },
      "MessageTypeColorField": {
        "description": "A hex color field (#RGB or #RRGGBB) used in a message type or partial input schema.",
        "properties": {
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the color field.",
            "properties": {
              "default": {
                "description": "The default hex color value.",
                "type": [
                  "string",
                  "null"
                ]
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "color"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "key",
          "label"
        ],
        "type": "object"
      },
      "MessageTypeImageField": {
        "description": "An image field used in a message type.",
        "properties": {
          "action": {
            "$ref": "#/$defs/MessageTypeTextField"
          },
          "alt": {
            "$ref": "#/$defs/MessageTypeTextField"
          },
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the image field.",
            "properties": {
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "image"
            ],
            "type": "string"
          },
          "url": {
            "$ref": "#/$defs/MessageTypeUrlField"
          }
        },
        "required": [
          "type",
          "key",
          "label",
          "url",
          "action",
          "alt"
        ],
        "type": "object"
      },
      "MessageTypeJsonField": {
        "description": "A JSON field used in a message type.",
        "properties": {
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the json field.",
            "properties": {
              "default": {
                "description": "The default value of the JSON field.",
                "type": [
                  "object",
                  "null"
                ]
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              },
              "schema": {
                "description": "A JSON schema used to validate the structure of the JSON provided. Must be a valid JSON schema.",
                "type": [
                  "object",
                  "null"
                ]
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "json"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "key",
          "label"
        ],
        "type": "object"
      },
      "MessageTypeListField": {
        "description": "A list field used in a message type.",
        "properties": {
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the list field.",
            "properties": {
              "default": {
                "description": "The default value of the list field.",
                "type": [
                  "array",
                  "null"
                ]
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "item_schema": {
                "description": "A JSON schema used to validate the structure of each item in the list. Must be a valid JSON schema.",
                "type": [
                  "object",
                  "null"
                ]
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "list"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "key",
          "label"
        ],
        "type": "object"
      },
      "MessageTypeMarkdownField": {
        "description": "A markdown field used in a message type.",
        "properties": {
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the markdown field.",
            "properties": {
              "default": {
                "description": "The default value of the markdown field.",
                "type": "string"
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "markdown"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "key",
          "label"
        ],
        "type": "object"
      },
      "MessageTypeMultiSelectField": {
        "description": "A multi-select field used in a message type.",
        "properties": {
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the multi_select field.",
            "properties": {
              "default": {
                "description": "The default values for the multi-select field.",
                "items": {
                  "type": "string"
                },
                "type": [
                  "array",
                  "null"
                ]
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "options": {
                "description": "The available options for the multi-select field.",
                "items": {
                  "properties": {
                    "label": {
                      "description": "The display label for the option.",
                      "type": "string"
                    },
                    "value": {
                      "description": "The value for the option.",
                      "type": "string"
                    }
                  },
                  "required": [
                    "value"
                  ],
                  "type": "object"
                },
                "type": "array"
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "multi_select"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "key",
          "label",
          "settings"
        ],
        "type": "object"
      },
      "MessageTypeNumberField": {
        "description": "A numeric field used in a message type or partial input schema, with optional min/max bounds and a unit label for display.",
        "properties": {
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the number field.",
            "properties": {
              "default": {
                "description": "The default numeric value.",
                "type": [
                  "number",
                  "null"
                ]
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "max": {
                "description": "Optional inclusive maximum allowed value.",
                "type": [
                  "number",
                  "null"
                ]
              },
              "min": {
                "description": "Optional inclusive minimum allowed value.",
                "type": [
                  "number",
                  "null"
                ]
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              },
              "unit_label": {
                "description": "Optional short label shown after the input (e.g. px, kg).",
                "type": [
                  "string",
                  "null"
                ]
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "number"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "key",
          "label"
        ],
        "type": "object"
      },
      "MessageTypeSelectField": {
        "description": "A select field used in a message type.",
        "properties": {
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the select field.",
            "properties": {
              "default": {
                "description": "The default value for the select field.",
                "type": [
                  "string",
                  "null"
                ]
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "options": {
                "description": "The available options for the select field.",
                "items": {
                  "properties": {
                    "label": {
                      "description": "The display label for the option.",
                      "type": "string"
                    },
                    "value": {
                      "description": "The value for the option.",
                      "type": "string"
                    }
                  },
                  "required": [
                    "value"
                  ],
                  "type": "object"
                },
                "type": "array"
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "select"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "key",
          "label",
          "settings"
        ],
        "type": "object"
      },
      "MessageTypeTextField": {
        "description": "A text field used in a message type.",
        "properties": {
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the text field.",
            "properties": {
              "default": {
                "description": "The default value of the text field.",
                "type": [
                  "string",
                  "null"
                ]
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "max_length": {
                "type": "integer"
              },
              "min_length": {
                "type": "integer"
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "text"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "key",
          "label"
        ],
        "type": "object"
      },
      "MessageTypeTextareaField": {
        "description": "A textarea field used in a message type.",
        "properties": {
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the textarea field.",
            "properties": {
              "default": {
                "description": "The default value of the textarea field.",
                "type": [
                  "string",
                  "null"
                ]
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "max_length": {
                "type": "integer"
              },
              "min_length": {
                "type": "integer"
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "textarea"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "key",
          "label"
        ],
        "type": "object"
      },
      "MessageTypeUrlField": {
        "description": "A URL field used in a message type.",
        "properties": {
          "key": {
            "description": "The unique key of the field.",
            "type": "string"
          },
          "label": {
            "description": "The label of the field.",
            "type": [
              "string",
              "null"
            ]
          },
          "settings": {
            "description": "Settings for the url field.",
            "properties": {
              "default": {
                "description": "The default value of the URL field.",
                "type": [
                  "string",
                  "null"
                ]
              },
              "description": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "placeholder": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "required": {
                "description": "Whether the field is required.",
                "type": "boolean"
              }
            },
            "type": "object"
          },
          "type": {
            "description": "The type of the field.",
            "enum": [
              "url"
            ],
            "type": "string"
          }
        },
        "required": [
          "type",
          "key",
          "label"
        ],
        "type": "object"
      },
      "PartialRequest": {
        "description": "A partial object with attributes to update or create a partial.",
        "properties": {
          "content": {
            "description": "The partial content.",
            "type": "string"
          },
          "description": {
            "description": "An arbitrary string attached to a partial object. Useful for adding notes about the partial for internal purposes. Maximum of 280 characters allowed.",
            "type": "string"
          },
          "icon_name": {
            "description": "The name of the icon to be used in the visual editor.",
            "type": "string"
          },
          "input_schema": {
            "description": "The field types available for the partial.",
            "items": {
              "anyOf": [
                {
                  "$ref": "#/$defs/MessageTypeBooleanField"
                },
                {
                  "$ref": "#/$defs/MessageTypeButtonField"
                },
                {
                  "$ref": "#/$defs/MessageTypeColorField"
                },
                {
                  "$ref": "#/$defs/MessageTypeImageField"
                },
                {
                  "$ref": "#/$defs/MessageTypeJsonField"
                },
                {
                  "$ref": "#/$defs/MessageTypeListField"
                },
                {
                  "$ref": "#/$defs/MessageTypeMarkdownField"
                },
                {
                  "$ref": "#/$defs/MessageTypeMultiSelectField"
                },
                {
                  "$ref": "#/$defs/MessageTypeNumberField"
                },
                {
                  "$ref": "#/$defs/MessageTypeSelectField"
                },
                {
                  "$ref": "#/$defs/MessageTypeTextField"
                },
                {
                  "$ref": "#/$defs/MessageTypeTextareaField"
                },
                {
                  "$ref": "#/$defs/MessageTypeUrlField"
                }
              ],
              "type": "object"
            },
            "type": "array"
          },
          "name": {
            "description": "A name for the partial. Must be at maximum 255 characters in length.",
            "type": "string"
          },
          "type": {
            "description": "The partial type. One of 'html', 'json', 'markdown', 'text'.",
            "enum": [
              "html",
              "text",
              "json",
              "markdown"
            ],
            "type": "string"
          },
          "visual_block_enabled": {
            "description": "Indicates whether the partial can be used in the visual editor. Only applies to HTML partials.",
            "type": "boolean"
          }
        },
        "required": [
          "type",
          "name",
          "content"
        ],
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "upsertPartial",
    "method": "PUT",
    "path": "/v1/partials/{partial_key}",
    "args": {
      "path": [
        "partial_key"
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
          "partial"
        ]
      }
    }
  }
};

export default tool;
