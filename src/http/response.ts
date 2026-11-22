const CHARS_PER_TOKEN = 4;
const MAX_TOKENS = 6_000;
const MAX_CHARS = MAX_TOKENS * CHARS_PER_TOKEN;

/** Keeps tool results under ~6K tokens, matching v1. */
export function truncateResponse(content: unknown): string {
  const text =
    typeof content === "string" ? content : (JSON.stringify(content, null, 2) ?? "undefined");
  if (text.length <= MAX_CHARS) return text;
  return `${text.slice(0, MAX_CHARS)}\n\n--- TRUNCATED ---\nResponse was ~${Math.ceil(
    text.length / CHARS_PER_TOKEN,
  ).toLocaleString(
    "en-US",
  )} tokens (limit: ${MAX_TOKENS.toLocaleString("en-US")}). Ask for less, e.g. a smaller page with limit, or a single resource.`;
}

/** Parses a response body as JSON when it says it is JSON, falling back to text. */
export async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  const contentType = response.headers.get("Content-Type") ?? "";
  if (!contentType.includes("json")) return text;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
