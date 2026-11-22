import type { ApiId } from "../registry/types";

export interface ToolsetDefinition {
  key: string;
  /** `handwritten` toolsets hold tools in src/tools/, not generated ones. */
  source: ApiId | "handwritten";
  description: string;
  /** OpenAPI tags whose operations land in this toolset (first tag wins). */
  tags: string[];
}

/**
 * Toolsets group tools for the `toolsets` URL parameter. Keys are unique
 * across both APIs, so they need no API prefix. Grouping lives here, not in
 * the specs, so it can be tuned without a spec change.
 */
export const TOOLSETS: ToolsetDefinition[] = [
  {
    key: "workflows",
    source: "mapi",
    description: "Workflows, goals, tags and reusable requests (Management API)",
    tags: ["Workflows", "Goals", "Tags", "Reusable requests"],
  },
  {
    key: "broadcasts",
    source: "mapi",
    description: "Broadcasts and the audiences they send to (Management API)",
    tags: ["Broadcasts", "Audiences"],
  },
  {
    key: "guides",
    source: "mapi",
    description: "In-app guides (Management API)",
    tags: ["Guides"],
  },
  {
    key: "templates",
    source: "mapi",
    description:
      "Email layouts, partials, translations, message types, assets and template previews",
    tags: ["Templates", "Email layouts", "Partials", "Translations", "Message types", "Assets"],
  },
  {
    key: "commits",
    source: "mapi",
    description: "Commits, branches, environments and variables (Management API)",
    tags: ["Commits", "Branches", "Environments", "Variables"],
  },
  {
    key: "channels",
    source: "mapi",
    description: "Channels and channel groups (Management API)",
    tags: ["Channels", "Channel Groups"],
  },
  {
    key: "data_sources",
    source: "mapi",
    description: "Sources, warehouses, warehouse syncs and item schemas (Management API)",
    tags: ["Sources", "Warehouses", "Warehouse syncs", "Schemas"],
  },
  {
    key: "preference_center",
    source: "mapi",
    description: "Preference center and preference categories (Management API)",
    tags: ["Preference center", "Preference categories"],
  },
  {
    key: "account",
    source: "mapi",
    description: "Account, members, webhooks and audit logs (Management API)",
    tags: ["Accounts", "Members", "Webhooks", "Audit logs", "Feedback", "API keys"],
  },
  {
    key: "users",
    source: "api",
    description: "Users, their preferences and channel data (public API)",
    tags: ["Users", "Channel data"],
  },
  {
    key: "objects",
    source: "api",
    description: "Objects and their subscriptions (public API)",
    tags: ["Objects", "Subscriptions"],
  },
  {
    key: "tenants",
    source: "api",
    description: "Tenants (public API)",
    tags: ["Tenants"],
  },
  {
    key: "messages",
    source: "api",
    description: "Sent messages, their status and in-app feeds (public API)",
    tags: ["Messages", "Feeds"],
  },
  {
    key: "workflow_runs",
    source: "api",
    description: "Trigger and cancel workflows and inspect workflow runs (public API)",
    tags: ["Workflows", "Workflow Triggers", "Workflow recipient runs"],
  },
  {
    key: "schedules",
    source: "api",
    description: "Recurring and one-off workflow schedules (public API)",
    tags: ["Schedules"],
  },
  {
    key: "audience_members",
    source: "api",
    description: "Add and remove audience members (public API)",
    tags: ["Audiences"],
  },
  {
    key: "guide_engagement",
    source: "api",
    description: "A user's guide messages and engagement (public API)",
    tags: ["Guides"],
  },
  {
    key: "providers",
    source: "api",
    description: "Slack and Microsoft Teams provider connections (public API)",
    tags: ["Providers"],
  },
  {
    key: "bulk_operations",
    source: "api",
    description: "Status of bulk operations (public API)",
    tags: ["Bulk operations", "Integrations"],
  },
  {
    key: "docs",
    source: "handwritten",
    description: "Search the Knock documentation",
    tags: [],
  },
  {
    key: "agent",
    source: "handwritten",
    description: "Knock's hosted agent for creating and editing resources",
    tags: [],
  },
];

/**
 * What a connection gets when its URL sets no `toolsets`. Writes are on by
 * default, so these toolsets' write tools count toward the token budget too.
 * The registry test keeps this set under DEFAULT_SESSION_TOKEN_BUDGET.
 */
export const DEFAULT_TOOLSETS = ["workflows", "commits", "docs", "agent"];

export const DEFAULT_SESSION_TOKEN_BUDGET = 25_000;

export function toolsetForTag(source: ApiId, tag: string): string {
  const match = TOOLSETS.find((t) => t.source === source && t.tags.includes(tag));
  if (!match)
    throw new Error(`No toolset for ${source} tag "${tag}"; add it to src/overrides/toolsets.ts`);
  return match.key;
}

export const TOOLSET_KEYS = new Set(TOOLSETS.map((t) => t.key));
