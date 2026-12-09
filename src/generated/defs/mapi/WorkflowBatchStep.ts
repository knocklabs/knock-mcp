// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "A batch function step. Read more in the [docs](https://docs.knock.app/designing-workflows/batch-function).",
  "properties": {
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
      "description": "The settings for the batch step.",
      "properties": {
        "batch_execution_mode": {
          "description": "The execution mode of the batch step. One of: `accumulate` or `flush_leading`. When set to `flush_leading`, the first item in the batch will be executed immediately, and the rest will be batched. See [these docs](https://docs.knock.app/designing-workflows/batch-function#immediately-flushing-the-first-item-in-a-batch) for more information.",
          "enum": [
            "accumulate",
            "flush_leading",
            null
          ],
          "type": [
            "string",
            "null"
          ]
        },
        "batch_items_max_limit": {
          "description": "The maximum number of batch items allowed in a batch. Between: 2 and 1000.",
          "type": [
            "integer",
            "null"
          ]
        },
        "batch_items_render_limit": {
          "description": "The maximum number of batch items allowed to be rendered into a template. Between: 1 and 100. Defaults to 10.",
          "type": [
            "integer",
            "null"
          ]
        },
        "batch_key": {
          "description": "The data property to use to batch notifications per recipient.",
          "type": [
            "string",
            "null"
          ]
        },
        "batch_order": {
          "description": "The order describing whether to return the first or last ten batch items in the activities variable. One of: `asc` or `desc`.",
          "enum": [
            "asc",
            "desc",
            null
          ],
          "type": [
            "string",
            "null"
          ]
        },
        "batch_until_field_path": {
          "description": "The data path to resolve the batch window. The resolved value must be an ISO-8601 timestamp 90 days or less from when the batch opens.",
          "type": [
            "string",
            "null"
          ]
        },
        "batch_window": {
          "anyOf": [
            {
              "$ref": "#/$defs/Duration"
            },
            {
              "type": "null"
            }
          ],
          "description": "The window of time to collect events in the batch. Must be 90 days or less.",
          "type": "object"
        },
        "batch_window_extension_limit": {
          "anyOf": [
            {
              "$ref": "#/$defs/Duration"
            },
            {
              "type": "null"
            }
          ],
          "description": "A duration object that describes the maximum duration a batch window can be extended to from opening when using a [sliding batch window](https://docs.knock.app/designing-workflows/batch-function#using-a-sliding-batch-window). Must be 90 days or less.",
          "type": "object"
        },
        "batch_window_type": {
          "description": "The type of the batch window used. One of: `fixed` or `sliding`.",
          "enum": [
            "fixed",
            "sliding",
            null
          ],
          "type": [
            "string",
            "null"
          ]
        },
        "workflow_version_mode": {
          "description": "Whether the batch is pinned to the opening workflow version or continues on the latest compatible version. One of: `pinned` or `latest`. New batch steps default to `latest`. Configs that omit the field hydrate as `pinned`. When set to `latest`, compatible triggers share a cross-version batch and resume on the latest published workflow after close.",
          "enum": [
            "pinned",
            "latest",
            null
          ],
          "type": [
            "string",
            "null"
          ]
        }
      },
      "type": "object"
    },
    "type": {
      "description": "The type of the workflow step.",
      "enum": [
        "batch"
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
