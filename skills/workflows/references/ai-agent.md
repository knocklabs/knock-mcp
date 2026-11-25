# AI agent steps

An AI agent step (`"type": "ai_agent"`) sends a prompt to a model and merges the answer into the run's `data`, for personalising later steps.

## Settings

- `model` (required): `provider:model` from the enum in `references/WorkflowAIAgentStep.json`, for example `anthropic:claude-sonnet-4-6`.
- `request_prompt` (required): the prompt, with Liquid (`{{ recipient.name }}`, `{{ data.* }}`). The key is `request_prompt`, not `prompt`.
- `response_type` (required): `text` or `json`.
- `response_schema`: a JSON Schema serialised as a string, required for `json` and not allowed for `text`.
- `web_search_enabled` and `halt_on_error` (whether a failed AI request stops the run).

## Reading the output

The result is merged into `data` under the step's `ref`:

- `json`: `{{ data.<ref>.<field> }}`, using the property names in `response_schema`.
- `text`: `{{ data.<ref>.text }}`.

```json
{
  "type": "ai_agent",
  "ref": "ai_subject",
  "settings": {
    "model": "anthropic:claude-sonnet-4-6",
    "request_prompt": "Write a short, friendly welcome email subject for {{ recipient.name }}, who signed up for the {{ data.plan }} plan.",
    "response_type": "json",
    "response_schema": "{\"type\":\"object\",\"properties\":{\"subject\":{\"type\":\"string\"}},\"required\":[\"subject\"]}"
  }
}
```

A later email step can then use `"subject": "{{ data.ai_subject.subject }}"`.

To test AI-personalised copy, put the existing step in one cohort of a random cohort step and, in the other, an AI agent step followed by a channel step that uses its output (`references/random-cohort.md`).
