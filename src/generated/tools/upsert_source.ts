// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "upsert_source",
  "title": "Upsert a source",
  "description": "Creates or updates a source with environment-specific settings, preprocess scripts, and event mappings.",
  "toolset": "data_sources",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "required": [
      "key"
    ],
    "properties": {
      "key": {
        "type": "string",
        "description": "The key of the source to upsert."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "source": {
        "type": "object",
        "description": "A source request for setting a source and its environment-specific configuration.",
        "required": [
          "name"
        ],
        "properties": {
          "custom_image_url": {
            "description": "An optional URL for a custom image representing the source.",
            "type": [
              "string",
              "null"
            ]
          },
          "description": {
            "description": "An optional description of the source.",
            "type": [
              "string",
              "null"
            ]
          },
          "environment_settings": {
            "description": "Per-environment settings keyed by environment slug. Full schema: call get_tool_schema with {\"tool\": \"upsert_source\", \"field\": \"source.environment_settings\"} before building this value.",
            "type": "object"
          },
          "name": {
            "description": "The human-readable name of the source.",
            "type": "string"
          },
          "preconfigured_provider": {
            "description": "When creating a source, bootstraps configuration from a preconfigured provider template. Ignored when updating an existing source.",
            "type": "string"
          }
        }
      }
    }
  },
  "summarizedFields": [
    "source.environment_settings"
  ],
  "fullInputSchema": {
    "type": "object",
    "properties": {
      "key": {
        "type": "string",
        "description": "The key of the source to upsert."
      },
      "environment": {
        "type": "string",
        "description": "The environment slug. When omitted, the account's default environment is used."
      },
      "source": {
        "$ref": "#/$defs/SourceRequest"
      }
    },
    "required": [
      "key"
    ],
    "$defs": {
      "SourcePreprocessScript": {
        "description": "A script that runs before source events are mapped.",
        "properties": {
          "language": {
            "description": "The programming language used by the preprocess script.",
            "enum": [
              "javascript"
            ],
            "type": "string"
          },
          "source": {
            "description": "The source code for the preprocess script.",
            "type": "string"
          }
        },
        "required": [
          "source",
          "language"
        ],
        "type": "object"
      },
      "SourceRequest": {
        "description": "A source request for setting a source and its environment-specific configuration.",
        "properties": {
          "custom_image_url": {
            "description": "An optional URL for a custom image representing the source.",
            "type": [
              "string",
              "null"
            ]
          },
          "description": {
            "description": "An optional description of the source.",
            "type": [
              "string",
              "null"
            ]
          },
          "environment_settings": {
            "additionalProperties": {
              "description": "Environment-specific source settings to configure.",
              "properties": {
                "mappings": {
                  "description": "Event action mappings to configure for this source in the environment.",
                  "items": {
                    "description": "An action mapping to configure for a source event.",
                    "properties": {
                      "action_parameters": {
                        "additionalProperties": true,
                        "description": "The action-specific parameters for the mapping.",
                        "type": [
                          "object",
                          "null"
                        ]
                      },
                      "action_type": {
                        "description": "The action that is performed when this mapping matches a source event.",
                        "enum": [
                          "workflows_trigger",
                          "users_identify",
                          "users_delete",
                          "objects_set",
                          "objects_delete",
                          "objects_subscribe",
                          "objects_unsubscribe",
                          "tenants_set",
                          "tenants_delete",
                          "audiences_add_member",
                          "audiences_remove_member"
                        ],
                        "type": "string"
                      },
                      "active": {
                        "description": "Whether the mapping is active. Set to false to deactivate the mapping without deleting it. Defaults to true.",
                        "type": "boolean"
                      },
                      "event_type": {
                        "description": "The decoded event type that triggers the action.",
                        "type": "string"
                      },
                      "is_deleted": {
                        "description": "Whether to delete the mapping. Workflow trigger mappings must be marked deleted before they can be removed.",
                        "type": "boolean"
                      }
                    },
                    "required": [
                      "event_type",
                      "action_type"
                    ],
                    "type": "object"
                  },
                  "type": "array"
                },
                "settings": {
                  "additionalProperties": true,
                  "description": "Writable source settings for this environment.",
                  "properties": {
                    "enforce_verification": {
                      "type": "boolean"
                    },
                    "event_type_path": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "idempotency_key_path": {
                      "type": [
                        "string",
                        "null"
                      ]
                    },
                    "preprocess_script": {
                      "description": "The preprocess script to configure for this source environment.",
                      "anyOf": [
                        {
                          "oneOf": [
                            {
                              "$ref": "#/$defs/SourcePreprocessScript"
                            }
                          ]
                        },
                        {
                          "type": "null"
                        }
                      ]
                    },
                    "timestamp_path": {
                      "type": [
                        "string",
                        "null"
                      ]
                    }
                  },
                  "type": "object"
                }
              },
              "type": "object"
            },
            "description": "Per-environment settings keyed by environment slug.",
            "type": "object"
          },
          "name": {
            "description": "The human-readable name of the source.",
            "type": "string"
          },
          "preconfigured_provider": {
            "description": "When creating a source, bootstraps configuration from a preconfigured provider template. Ignored when updating an existing source.",
            "type": "string"
          }
        },
        "required": [
          "name"
        ],
        "type": "object"
      }
    }
  },
  "request": {
    "api": "mapi",
    "operationId": "upsertSource",
    "method": "PUT",
    "path": "/v1/sources/{key}",
    "args": {
      "path": [
        "key"
      ],
      "query": [
        "environment"
      ],
      "body": {
        "mode": "flat",
        "fields": [
          "source"
        ]
      }
    }
  }
};

export default tool;
