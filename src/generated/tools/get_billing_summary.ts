// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "get_billing_summary",
  "title": "Get billing summary",
  "description": "Returns a snapshot of the current draft invoice for the account, including amount due, plan, per-metric usage, and remaining credit blocks.",
  "toolset": "account",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {}
  },
  "request": {
    "api": "mapi",
    "operationId": "getBillingSummary",
    "method": "GET",
    "path": "/v1/billing/summary",
    "args": {
      "path": [],
      "query": []
    }
  }
};

export default tool;
