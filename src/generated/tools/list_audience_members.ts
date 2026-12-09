// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "list_audience_members",
  "title": "List members",
  "description": "Returns a paginated list of members for the specified audience.\n\nStatic audiences list members by the time they were added, newest first.\n\nDynamic audiences list their current members ordered by user ID. They support only\nforward pagination with `after` and return a `null` `total_count`.\n\nThe rate limit depends on the audience type. Static audiences use tier 4, and dynamic\naudiences use tier 2. Requests for static audiences and requests for dynamic audiences\ncount against separate limits. We plan to change this endpoint to tier 2 for all audience\ntypes in a future release. Design your integration for tier 2 now.",
  "toolset": "audiences",
  "annotations": {
    "readOnlyHint": true,
    "destructiveHint": false,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "key": {
        "type": "string",
        "description": "The key of the audience."
      },
      "after": {
        "type": "string",
        "description": "The cursor to fetch entries after."
      },
      "before": {
        "type": "string",
        "description": "The cursor to fetch entries before. Static audiences only."
      },
      "page_size": {
        "type": "integer",
        "description": "The number of members per page (defaults to 25). Static audiences return at most 25 members per page, and dynamic audiences return at most 1,000. A larger value returns the maximum. For dynamic audiences, set `page_size` up to 1,000 to list many members."
      },
      "environment": {
        "type": "string",
        "description": "The Knock environment to call, such as development or production. The server uses that environment's secret key. When omitted, the account's default environment is used."
      }
    },
    "required": [
      "key"
    ]
  },
  "request": {
    "api": "api",
    "operationId": "listAudienceMembers",
    "method": "GET",
    "path": "/v1/audiences/{key}/members",
    "args": {
      "path": [
        "key"
      ],
      "query": [
        "after",
        "before",
        "page_size"
      ]
    }
  }
};

export default tool;
