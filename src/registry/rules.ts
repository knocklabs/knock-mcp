import { HANDWRITTEN_TOOLS } from "../tools/handwritten";
import { SCHEMA_LOOKUP_TOOL } from "./summarize";

/**
 * Claude web and desktop drop any tool whose input schema reaches this many
 * characters. Tools at or
 * over it are exec-only: tools mode doesn't list them.
 */
export const INPUT_SCHEMA_CHAR_LIMIT = 16_384;

export const MAX_TOOL_NAME_LENGTH = 55;
const TOOL_NAME_PATTERN = /^[a-zA-Z0-9_-]+$/;

/** Names of the hand-written tools in src/tools/, reserved so generated names can't take them. */
export const HANDWRITTEN_TOOL_NAMES = [
  ...HANDWRITTEN_TOOLS.map((tool) => tool.name),
  "exec",
  "exec_read",
  "exec_write",
  SCHEMA_LOOKUP_TOOL,
];

export function assertToolName(name: string, where: string): void {
  if (name.length > MAX_TOOL_NAME_LENGTH) {
    throw new Error(`${where}: tool name ${name} is over ${MAX_TOOL_NAME_LENGTH} characters`);
  }
  if (!TOOL_NAME_PATTERN.test(name)) {
    throw new Error(`${where}: tool name ${name} has characters outside [a-zA-Z0-9_-]`);
  }
}
