// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "additionalProperties": {
    "description": "Channel data for a given channel type.",
    "oneOf": [
      {
        "$ref": "#/$defs/PushChannelDataTokensOnly"
      },
      {
        "$ref": "#/$defs/PushChannelDataDevicesOnly"
      },
      {
        "$ref": "#/$defs/AWSSNSPushChannelDataTargetARNsOnly"
      },
      {
        "$ref": "#/$defs/AWSSNSPushChannelDataDevicesOnly"
      },
      {
        "$ref": "#/$defs/OneSignalChannelDataPlayerIdsOnly"
      },
      {
        "$ref": "#/$defs/SlackChannelData"
      },
      {
        "$ref": "#/$defs/MsTeamsChannelData"
      },
      {
        "$ref": "#/$defs/DiscordChannelData"
      }
    ]
  },
  "description": "A request to set channel data for a type of channel inline.",
  "type": "object"
};

export default def;
