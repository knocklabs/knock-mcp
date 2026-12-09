// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A condition to evaluate for audience membership.",
  "properties": {
    "argument": {
      "description": "The argument to compare against. Can be a static value (string, number, boolean) or a dynamic path expression. For `is_timestamp_between`, a JSON object with ISO 8601 `start` and `end` datetimes, where `start` is before `end`.",
      "type": [
        "string",
        "null"
      ]
    },
    "operator": {
      "description": "The operator to use when evaluating the condition. `is_audience_member` and `is_not_audience_member` can't be used when creating or updating an audience.",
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
    "property": {
      "description": "The property to be evaluated. Properties are dynamic values using path expressions like `recipient.plan` or `recipient.created_at`.",
      "type": "string"
    }
  },
  "required": [
    "property",
    "operator"
  ],
  "type": "object"
};

export default def;
