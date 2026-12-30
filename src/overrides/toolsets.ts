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
    description: "Workflows and reusable requests (Management API)",
    tags: ["Workflows", "Reusable requests"],
  },
  {
    key: "goals",
    source: "mapi",
    description: "Goals and attaching them to workflows (Management API)",
    tags: ["Goals"],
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
    key: "analytics",
    source: "mapi",
    description:
      "Message, workflow, broadcast, guide and channel analytics: counts and engagement over time (Management API)",
    tags: ["Analytics"],
  },
  {
    key: "content",
    source: "mapi",
    description:
      "Email layouts, partials, translations, message types, assets, template previews, tags and preference categories (Management API)",
    tags: [
      "Templates",
      "Email layouts",
      "Partials",
      "Translations",
      "Message types",
      "Assets",
      "Tags",
      "Preference categories",
    ],
  },
  {
    key: "version_control",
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
    description: "The preference center (Management API)",
    tags: ["Preference center"],
  },
  {
    key: "account",
    source: "mapi",
    description:
      "Account, members, webhooks, audit logs, API request logs, custom domains and signing keys (Management API)",
    tags: [
      "Accounts",
      "Members",
      "Webhooks",
      "Audit logs",
      "API logs",
      "Feedback",
      "API keys",
      "Domains",
      "Signing keys",
    ],
  },
  {
    key: "recipients",
    source: "api",
    description:
      "Users, objects and tenants, with their preferences, channel data, subscriptions, schedules and audience memberships (public API)",
    tags: [
      "Users",
      "Channel data",
      "Objects",
      "Subscriptions",
      "Tenants",
      "Schedules",
      "Audiences",
    ],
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
    description:
      "Knock's hosted agent for creating and editing resources and answering analytics questions",
    tags: [],
  },
];

/**
 * What a connection gets when its URL names no `toolsets` or `tools`: every
 * toolset, listed as ~290 tools (~112K tokens) in tools mode unless the URL
 * sets mode=exec, which reaches them through one exec tool.
 */
export const DEFAULT_TOOLSETS = TOOLSETS.map((t) => t.key);

/**
 * A build-server test keeps a default session's tools/list (every tool, listed)
 * under this. Clients that search tools rather than load them don't pay it.
 */
export const DEFAULT_SESSION_TOKEN_BUDGET = 115_000;

/** A build-server test keeps a mode=exec session's tools/list under this. */
export const EXEC_SESSION_TOKEN_BUDGET = 10_000;

export function toolsetForTag(source: ApiId, tag: string): string {
  const match = TOOLSETS.find((t) => t.source === source && t.tags.includes(tag));
  if (!match)
    throw new Error(`No toolset for ${source} tag "${tag}"; add it to src/overrides/toolsets.ts`);
  return match.key;
}

export const TOOLSET_KEYS = new Set(TOOLSETS.map((t) => t.key));
