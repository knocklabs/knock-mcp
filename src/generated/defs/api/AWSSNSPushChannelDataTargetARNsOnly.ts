// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = {
  "description": "AWS SNS push channel data.",
  "properties": {
    "target_arns": {
      "description": "A list of platform endpoint ARNs. See [Setting up an Amazon SNS platform endpoint for mobile notifications](https://docs.aws.amazon.com/sns/latest/dg/mobile-platform-endpoint.html).",
      "items": {
        "description": "The ARN of a platform endpoint associated with a platform application and a device token. See [Setting up an Amazon SNS platform endpoint for mobile notifications](https://docs.aws.amazon.com/sns/latest/dg/mobile-platform-endpoint.html).",
        "type": "string"
      },
      "type": "array"
    }
  },
  "required": [
    "target_arns"
  ],
  "type": "object"
};

export default def;
