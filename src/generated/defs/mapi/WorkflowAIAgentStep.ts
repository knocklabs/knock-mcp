// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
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
};

export default def;
