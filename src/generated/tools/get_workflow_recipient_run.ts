// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_workflow_recipient_run",
  "title": "Get a workflow recipient run",
  "description": "Returns a single workflow recipient run with its associated events.",
  "toolset": "workflow_runs",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "id": {
        "type": "string",
        "description": "The unique identifier for the workflow recipient run (per-recipient)."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "id"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "getWorkflowRecipientRun",
    "method": "GET",
    "path": "/v1/workflow_recipient_runs/{id}",
    "args": {
      "path": [
        "id"
      ],
      "query": []
    }
  }
};

export default tool;
