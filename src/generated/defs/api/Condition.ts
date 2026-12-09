// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A condition to be evaluated.",
  "properties": {
    "argument": {
      "description": "The argument value to compare against in the condition.",
      "type": [
        "string",
        "null"
      ]
    },
    "operator": {
      "description": "The operator to use in the condition evaluation.",
      "enum": [
        "equal_to",
        "not_equal_to",
        "greater_than",
        "less_than",
        "greater_than_or_equal_to",
        "less_than_or_equal_to",
        "contains",
        "not_contains",
        "empty",
        "not_empty",
        "exists",
        "not_exists",
        "contains_all",
        "not_contains_all",
        "is_timestamp",
        "is_not_timestamp",
        "is_timestamp_on_or_after",
        "is_timestamp_before",
        "is_timestamp_on_or_after_date",
        "is_timestamp_before_date",
        "is_timestamp_between",
        "is_between",
        "is_audience_member",
        "is_not_audience_member"
      ],
      "type": "string"
    },
    "variable": {
      "description": "The variable to be evaluated in the condition.",
      "type": "string"
    }
  },
  "required": [
    "variable",
    "operator",
    "argument"
  ],
  "type": "object"
};

export default def;
