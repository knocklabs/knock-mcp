// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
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
};

export default def;
