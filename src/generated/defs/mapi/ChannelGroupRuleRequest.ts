// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A rule that determines if a channel should be executed as part of a channel group.",
  "properties": {
    "argument": {
      "description": "For conditional rules, the value to compare against. Required for `if` and `unless` rules unless the operator takes no value, such as `exists`. For `is_in_random_cohort`, a 0–100 percentage with at most one decimal place.",
      "type": [
        "string",
        "null"
      ]
    },
    "channel_key": {
      "description": "The key of the channel this rule applies to.",
      "type": "string"
    },
    "index": {
      "description": "The order index of this rule within the channel group.",
      "type": "integer"
    },
    "operator": {
      "description": "For conditional rules, the operator to apply. Required for `if` and `unless` rules. For `is_in_random_cohort`, `variable` must be `recipient.id` and `argument` is a 0–100 percentage.",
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
        "is_not_audience_member",
        "is_in_random_cohort",
        null
      ],
      "type": [
        "string",
        "null"
      ]
    },
    "rule_type": {
      "description": "The type of rule (if = conditional, unless = negative conditional, always = always apply).",
      "enum": [
        "if",
        "unless",
        "always"
      ],
      "type": "string"
    },
    "variable": {
      "description": "For conditional rules, the variable to evaluate. Required for `if` and `unless` rules, except with an audience operator. For `is_in_random_cohort`, must be `recipient.id`.",
      "type": [
        "string",
        "null"
      ]
    }
  },
  "required": [
    "channel_key",
    "rule_type"
  ],
  "type": "object"
};

export default def;
