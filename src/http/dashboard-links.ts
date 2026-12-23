import type { RegisteredTool } from "../registry";
import type { IsolateCache } from "./isolate-cache";
import { isNode, type Node } from "./response";

/**
 * Builds Knock dashboard links for tool results, so the user can open what
 * the agent read or changed in one click.
 * Pages live at `<dashboard>/<account slug>/<environment slug>/...`; a
 * branch is an environment with the branch's slug.
 */
export interface DashboardLinks {
  base: string;
  /** The session's account slug from whoami; undefined when it can't be read. */
  accountSlug: () => Promise<string | undefined>;
}

/** Management API resources → dashboard sections. */
const MAPI_SECTIONS: Record<string, string> = {
  workflows: "workflows",
  broadcasts: "broadcasts",
  guides: "guides",
  email_layouts: "layouts",
  partials: "partials",
  message_types: "message-types",
};

/** Sub-actions whose results aren't the saved resource. */
const NOT_SAVED = new Set(["validate", "preview"]);

/** Public API resources with a dashboard page; ids come from the path parameters. */
const API_PAGES: Record<string, (args: Record<string, unknown>) => string> = {
  "/v1/users/{user_id}": (args) => `users/${segment(args.user_id)}`,
  "/v1/tenants/{id}": (args) => `tenants/${segment(args.id)}`,
  "/v1/objects/{collection}/{id}": (args) =>
    `objects/${segment(args.collection)}/${segment(args.id)}`,
  "/v1/messages/{message_id}": (args) => `messages/${segment(args.message_id)}`,
};

function segment(value: unknown): string {
  return encodeURIComponent(String(value));
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value ? value : undefined;
}

/** The resource in a result: the body itself, or the one object it wraps (`{workflow: {...}}`). */
function resourceIn(body: Node): Node | undefined {
  if (str(body.key)) return body;
  const values = Object.values(body);
  if (values.length === 1 && isNode(values[0]) && str(values[0].key)) return values[0];
  return undefined;
}

/** The dashboard path (after the account slug) for a result, or undefined when there's no page. */
export function dashboardPath(
  tool: RegisteredTool,
  args: Record<string, unknown>,
  body: unknown,
): string | undefined {
  if (!isNode(body)) return undefined;
  const requested = str(args.branch) ?? str(args.environment);

  if (tool.api === "api") {
    const page = tool.method !== "DELETE" ? API_PAGES[tool.path] : undefined;
    return page && requested ? `${segment(requested)}/${page(args)}` : undefined;
  }

  const match = /^\/v1\/([a-z_]+)(?:\/\{[^}]+\})?(?:\/([a-z_]+))?$/.exec(tool.path);
  if (!match) return undefined;
  const [, resource, action] = match;

  if (resource === "commits") {
    if (tool.method !== "GET") return undefined;
    const first = Array.isArray(body.entries) && isNode(body.entries[0]) ? body.entries[0] : body;
    const environment = requested ?? str(first.environment);
    return environment ? `${segment(environment)}/commits` : undefined;
  }

  const section = MAPI_SECTIONS[resource];
  if (!section || (action && NOT_SAVED.has(action))) return undefined;

  const item = resourceIn(body);
  if (item) {
    // A branch is its own dashboard environment; the resource reports the environment it sits under.
    const environment = str(args.branch) ?? str(item.environment) ?? requested;
    return environment ? `${segment(environment)}/${section}/${segment(item.key)}` : undefined;
  }
  if (tool.method === "GET" && !action && Array.isArray(body.entries)) {
    const first = isNode(body.entries[0]) ? body.entries[0] : {};
    const environment = requested ?? str(first.environment);
    return environment ? `${segment(environment)}/${section}` : undefined;
  }
  return undefined;
}

/** Adds `dashboard_url` to the front of a result that has a dashboard page. */
export async function withDashboardUrl(
  tool: RegisteredTool,
  args: Record<string, unknown>,
  body: unknown,
  links: DashboardLinks | undefined,
): Promise<unknown> {
  if (!links || !isNode(body)) return body;
  const path = dashboardPath(tool, args, body);
  if (!path) return body;
  const slug = await links.accountSlug();
  if (!slug) return body;
  return { dashboard_url: `${links.base}/${segment(slug)}/${path}`, ...body };
}

/**
 * Account slug lookup for one session: one whoami call, shared by concurrent
 * callers. A failed lookup isn't cached, so the next result tries again.
 */
export function accountSlugLookup(
  whoami: () => Promise<Response>,
  shared?: { cache: IsolateCache<string>; credentialKey: () => Promise<string> },
): () => Promise<string | undefined> {
  const load = async () => {
    const key = await shared?.credentialKey();
    const cached = key === undefined ? undefined : shared?.cache.get(key);
    if (cached !== undefined) return cached;
    const response = await whoami();
    if (!response.ok) throw new Error(`whoami failed with ${response.status}`);
    const body = (await response.json()) as { account_slug?: unknown };
    const slug = str(body.account_slug);
    if (!slug) throw new Error("whoami returned no account_slug");
    if (key !== undefined) shared?.cache.set(key, slug);
    return slug;
  };

  let pending: Promise<string | undefined> | undefined;
  return () => {
    pending ??= load().catch(() => {
      pending = undefined;
      return undefined;
    });
    return pending;
  };
}
