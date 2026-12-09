import type { KnockApi } from "../tool-types";

/**
 * Toolsets group generated tools by their OpenAPI tags. The grouping lives
 * here, not in the specs, so it can be tuned. Keys are unique across both
 * APIs, so a URL never needs an API prefix; `audiences` spans both.
 */
export interface ToolsetInfo {
  description: string;
}

export const TOOLSETS: Record<string, ToolsetInfo> = {
  // Management API: configuration.
  workflows: { description: "Workflows: author, validate, test-run, activate and archive" },
  goals: { description: "Conversion goals and what they are attached to" },
  reusable_requests: { description: "Reusable HTTP requests for fetch steps" },
  broadcasts: { description: "Broadcasts" },
  audiences: { description: "Audiences and their members" },
  guides: { description: "Guides, guide groups and message types" },
  templates: {
    description: "Template previews, partials, email layouts, translations and assets",
  },
  commits: { description: "Commits, branches, environments and variables" },
  channels: { description: "Channels, channel groups and channel providers" },
  data_sources: { description: "Sources, warehouses, warehouse syncs and schemas" },
  preference_settings: { description: "The preference center and preference categories" },
  account: { description: "Account, members, webhooks, tags and audit logs" },
  // Public API: data and messages.
  users: { description: "Users" },
  objects: { description: "Objects and their subscriptions" },
  tenants: { description: "Tenants" },
  messages: { description: "Sent messages, their events and delivery logs, and in-app feeds" },
  workflow_runs: { description: "Trigger and cancel workflows, and inspect workflow runs" },
  schedules: { description: "Workflow schedules" },
  preferences: { description: "User and object preferences" },
  channel_data: { description: "Recipient channel data and provider (Slack, Teams) helpers" },
  user_guides: { description: "Guide engagement for a user" },
  bulk_operations: { description: "Bulk operation status" },
  // Hand-written tools.
  agent: { description: "The Knock agent, which authors workflows, guides and more for you" },
  docs: { description: "Search Knock's documentation" },
};

/**
 * Toolsets a connection gets when its URL names none: everything needed to
 * build and ship notifications, plus debugging sent messages. Kept under the
 * default session's token budget (see src/catalog.test.ts).
 */
export const DEFAULT_TOOLSETS = ["workflows", "commits", "messages", "agent", "docs"];

/**
 * Tags that win over an operation's first tag, because the specs list them
 * second on operations they describe best (preference operations are tagged
 * Users or Objects first).
 */
const PRIORITY_TAGS: Record<KnockApi, string[]> = {
  mapi: [],
  api: ["Preferences", "Channel data", "Subscriptions", "Schedules"],
};

const TOOLSET_BY_TAG: Record<KnockApi, Record<string, string>> = {
  mapi: {
    Workflows: "workflows",
    Goals: "goals",
    "Reusable requests": "reusable_requests",
    Broadcasts: "broadcasts",
    Audiences: "audiences",
    Guides: "guides",
    "Message types": "guides",
    Templates: "templates",
    Partials: "templates",
    "Email layouts": "templates",
    Translations: "templates",
    Assets: "templates",
    Commits: "commits",
    Branches: "commits",
    Environments: "commits",
    Variables: "commits",
    Channels: "channels",
    "Channel Groups": "channels",
    Sources: "data_sources",
    Warehouses: "data_sources",
    "Warehouse syncs": "data_sources",
    Schemas: "data_sources",
    "Preference center": "preference_settings",
    "Preference categories": "preference_settings",
    Accounts: "account",
    Members: "account",
    Webhooks: "account",
    Tags: "account",
    "Audit logs": "account",
    "API keys": "account",
    Feedback: "account",
    "Headless accounts": "account",
  },
  api: {
    Users: "users",
    Objects: "objects",
    Subscriptions: "objects",
    Tenants: "tenants",
    Messages: "messages",
    Feeds: "messages",
    Workflows: "workflow_runs",
    "Workflow Triggers": "workflow_runs",
    "Workflow recipient runs": "workflow_runs",
    Schedules: "schedules",
    Preferences: "preferences",
    "Preference center": "preferences",
    "Channel data": "channel_data",
    Providers: "channel_data",
    Slack: "channel_data",
    "Microsoft Teams": "channel_data",
    Integrations: "channel_data",
    Guides: "user_guides",
    Audiences: "audiences",
    "Bulk operations": "bulk_operations",
  },
};

/** The toolset for a generated tool's tags. Throws for a tag nobody has placed yet. */
export function toolsetForTags(api: KnockApi, tags: string[]): string {
  const tag = PRIORITY_TAGS[api].find((t) => tags.includes(t)) ?? tags[0];
  const toolset = tag ? TOOLSET_BY_TAG[api][tag] : undefined;
  if (!toolset)
    throw new Error(`No toolset for ${api} tag "${tag}"; add it to src/overrides/toolsets.ts`);
  return toolset;
}
