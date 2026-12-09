// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "The repeat rule for the schedule.",
  "properties": {
    "__typename": {
      "description": "The typename of the schema.",
      "type": "string"
    },
    "day_of_month": {
      "description": "The day of the month to repeat the schedule.",
      "type": [
        "integer",
        "null"
      ]
    },
    "days": {
      "description": "The days of the week to repeat the schedule.",
      "items": {
        "description": "An identifier for a day of the week.",
        "enum": [
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat",
          "sun"
        ],
        "type": "string"
      },
      "type": [
        "array",
        "null"
      ]
    },
    "frequency": {
      "description": "The frequency of the schedule.",
      "enum": [
        "daily",
        "weekly",
        "monthly",
        "hourly"
      ],
      "type": "string"
    },
    "hours": {
      "description": "The hour of the day to repeat the schedule.",
      "type": [
        "integer",
        "null"
      ]
    },
    "interval": {
      "default": 1,
      "description": "The interval of the schedule.",
      "type": "integer"
    },
    "minutes": {
      "description": "The minute of the hour to repeat the schedule.",
      "type": [
        "integer",
        "null"
      ]
    }
  },
  "required": [
    "frequency"
  ],
  "type": "object"
};

export default def;
