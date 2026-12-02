import { resolveMapiAccessMode } from "./code-mode/access";
import { resolveEffectiveSelectedGroups } from "./tool-groups";
import type { MapiAccessMode } from "./types";

/**
 * Tool groups for an OAuth session. AuthKit owns sign-in and consent now, so
 * the tool-group picker that used to sit in this worker's authorize flow is
 * gone. Clients pick groups in the MCP URL instead, e.g.
 * `https://mcp.knock.app/mcp?groups=debug,documentation&mapi=read`. Without
 * `groups`, a session gets the groups that are on by default.
 */
export function toolSelectionFromUrl(url: URL): {
  selectedGroups: string[];
  mapiAccessMode?: MapiAccessMode;
} {
  const requested = url.searchParams
    .getAll("groups")
    .flatMap((value) => value.split(","))
    .map((key) => key.trim())
    .filter(Boolean);
  const selectedGroups = resolveEffectiveSelectedGroups(requested);
  const mapiAccessMode = resolveMapiAccessMode(selectedGroups, url.searchParams.get("mapi"));
  return { selectedGroups, ...(mapiAccessMode ? { mapiAccessMode } : {}) };
}
