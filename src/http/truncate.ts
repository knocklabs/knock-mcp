const CHARS_PER_TOKEN = 4;
const MAX_TOKENS = 6_000;
const MAX_CHARS = MAX_TOKENS * CHARS_PER_TOKEN;

/** Caps a tool result at ~6K tokens, saying how large it was. */
export function truncateResponse(content: unknown): string {
  const text =
    typeof content === "string" ? content : (JSON.stringify(content, null, 2) ?? "undefined");
  if (text.length <= MAX_CHARS) return text;
  return `${text.slice(0, MAX_CHARS)}\n\n--- TRUNCATED ---\nResponse was ~${Math.ceil(
    text.length / CHARS_PER_TOKEN,
  ).toLocaleString()} tokens (limit: ${MAX_TOKENS.toLocaleString()}). Use a smaller or more specific result, for example a lower limit or a filter.`;
}
