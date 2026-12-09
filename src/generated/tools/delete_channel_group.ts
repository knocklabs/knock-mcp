// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = {
  "name": "delete_channel_group",
  "title": "Delete a channel group",
  "description": "Archives (soft deletes) a channel group by key. Channel groups are account-wide, so this\ndeletes the group in every environment.\n\nReturns a 422 with the code `channel_group_in_use` while a workflow that isn't archived, or a\nbroadcast that hasn't been sent, targets the group in any environment or branch. Knock checks\nboth a workflow's saved changes and its published version. Deleting a group frees its key, so\nupserting the same key afterward creates a new channel group.",
  "toolset": "channels",
  "annotations": {
    "readOnlyHint": false,
    "destructiveHint": true,
    "idempotentHint": true,
    "openWorldHint": true
  },
  "inputSchema": {
    "type": "object",
    "properties": {
      "channel_group_key": {
        "type": "string",
        "description": "The key of the channel group to delete."
      }
    },
    "required": [
      "channel_group_key"
    ]
  },
  "request": {
    "api": "mapi",
    "operationId": "deleteChannelGroup",
    "method": "DELETE",
    "path": "/v1/channel_groups/{channel_group_key}",
    "args": {
      "path": [
        "channel_group_key"
      ],
      "query": []
    }
  }
};

export default tool;
