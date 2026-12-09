// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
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
};

export default def;
