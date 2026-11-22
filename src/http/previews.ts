import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import type { RegisteredTool } from "../registry";
import { CONFIRMATION_TTL_MS } from "./confirmations";
import { buildPath, sendRequest, type ExecutorContext } from "./executor";
import { readBody } from "./response";

/** A preview lookup found a problem worth stopping at, such as a missing record. */
class PreviewError extends Error {}

type Args = Record<string, unknown>;
type Describe = (args: Args, ctx: ExecutorContext, tool: RegisteredTool) => Promise<string>;

const text = (value: unknown): string | undefined =>
  typeof value === "string" && value ? value : undefined;

function environmentLabel(args: Args): string {
  return text(args.environment) ? `the ${args.environment} environment` : "the default environment";
}

/** Query string for Management API reads, carrying the call's environment and branch. */
function mapiQuery(args: Args, extra: Record<string, string> = {}): string {
  const query = new URLSearchParams(extra);
  for (const key of ["environment", "branch"]) {
    const value = text(args[key]);
    if (value) query.set(key, value);
  }
  return query.size ? `?${query}` : "";
}

/** Reads one record for a preview. A 404 stops the confirmation with `notFound`. */
async function read(
  ctx: ExecutorContext,
  request: { api: "mapi" | "api"; url: string; environment?: string },
  notFound: string,
): Promise<Record<string, unknown>> {
  const response = await sendRequest(ctx, { ...request, method: "GET" });
  const body = await readBody(response);
  if (response.status === 404) throw new PreviewError(notFound);
  if (!response.ok) {
    throw new PreviewError(
      `Couldn't look up what this would affect (${response.status}): ${JSON.stringify(body).slice(0, 300)}`,
    );
  }
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
}

function idList(ids: unknown, noun: string): string {
  const list = Array.isArray(ids) ? ids.map(String) : [];
  const shown = list.slice(0, 10).join(", ");
  return `${list.length} ${noun}${list.length === 1 ? "" : "s"} (${shown}${list.length > 10 ? ", …" : ""})`;
}

function recipientLabel(record: Record<string, unknown>): string {
  const details = [text(record.name), text(record.email)].filter(Boolean).join(", ");
  return details ? ` (${details})` : "";
}

/** What each confirmed action will do, keyed by operationId. */
const DESCRIBE: Record<string, Describe> = {
  async sendBroadcast(args, ctx) {
    const key = String(args.broadcast_key);
    const broadcast = await read(
      ctx,
      { api: "mapi", url: `/v1/broadcasts/${encodeURIComponent(key)}${mapiQuery(args)}` },
      `There's no broadcast "${key}" in ${environmentLabel(args)}.`,
    );
    const audience = text(broadcast.target_audience_key);
    const when = text(args.send_at) ? `at ${args.send_at}` : "now";
    const lines = [
      `Sends the broadcast "${text(broadcast.name) ?? key}" ${when} to ${
        audience
          ? `members of the audience "${audience}"`
          : "EVERY user in the environment (it has no target audience)"
      }, in ${environmentLabel(args)}. Sending can't be undone.`,
    ];
    if (broadcast.status && broadcast.status !== "draft") {
      lines.push(`Its status is ${broadcast.status}; only a draft can be sent, so this will fail.`);
    }
    return lines.join("\n");
  },

  async deleteUser(args, ctx) {
    const id = String(args.user_id);
    const environment = text(args.environment);
    const user = await read(
      ctx,
      { api: "api", url: `/v1/users/${encodeURIComponent(id)}`, environment },
      `There's no user "${id}" in ${environmentLabel(args)}.`,
    );
    return `Permanently deletes the user "${id}"${recipientLabel(user)} and all their data in ${environmentLabel(args)}. This can't be undone.`;
  },

  async deleteObject(args, ctx) {
    const collection = String(args.collection);
    const id = String(args.id);
    const environment = text(args.environment);
    const object = await read(
      ctx,
      {
        api: "api",
        url: `/v1/objects/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`,
        environment,
      },
      `There's no object "${id}" in the "${collection}" collection in ${environmentLabel(args)}.`,
    );
    return `Permanently deletes the object "${id}"${recipientLabel(object)} from the "${collection}" collection in ${environmentLabel(args)}. This can't be undone.`;
  },

  async deleteTenant(args, ctx) {
    const id = String(args.id);
    const environment = text(args.environment);
    const tenant = await read(
      ctx,
      { api: "api", url: `/v1/tenants/${encodeURIComponent(id)}`, environment },
      `There's no tenant "${id}" in ${environmentLabel(args)}.`,
    );
    return `Permanently deletes the tenant "${id}"${recipientLabel(tenant)} and its data in ${environmentLabel(args)}. This can't be undone.`;
  },

  async bulkDeleteUsers(args) {
    return `Permanently deletes ${idList(args.user_ids, "user")} and all their data in ${environmentLabel(args)}. This can't be undone.`;
  },

  async bulkDeleteObjects(args) {
    return `Permanently deletes ${idList(args.object_ids, "object")} from the "${args.collection}" collection in ${environmentLabel(args)}. This can't be undone.`;
  },

  async bulkDeleteTenants(args) {
    return `Permanently deletes ${idList(args.tenant_ids, "tenant")} and their data in ${environmentLabel(args)}. This can't be undone.`;
  },

  async commitAllChanges(args) {
    const type = args.resource_type;
    const types = Array.isArray(type) ? type.join(", ") : text(type);
    const scope = types
      ? `uncommitted changes to ${types}${text(args.resource_id) ? ` "${args.resource_id}"` : ""}`
      : "EVERY uncommitted change, across all resources and including other people's work,";
    const where = text(args.branch) ? `the branch "${args.branch}"` : environmentLabel(args);
    return `Commits ${scope} in ${where}, publishing them there.`;
  },

  async promoteAllCommits(args, ctx) {
    const target = String(args.to_environment);
    const filters: Record<string, string> = { promoted: "false", limit: "50" };
    const type = args.resource_type;
    if (typeof type === "string") filters.resource_type = type;
    if (text(args.resource_id)) filters.resource_id = String(args.resource_id);

    let source: string;
    let query: URLSearchParams;
    if (target === "development") {
      const branch = text(args.branch);
      if (!branch) throw new PreviewError("Promoting to development merges a branch: pass branch.");
      source = `the branch "${branch}"`;
      query = new URLSearchParams({ ...filters, environment: "development", branch });
    } else {
      const environments = await read(
        ctx,
        { api: "mapi", url: "/v1/environments" },
        "Couldn't list the account's environments.",
      );
      const entries = (Array.isArray(environments.entries) ? environments.entries : []) as {
        slug?: string;
        order?: number;
      }[];
      const sorted = entries
        .filter((e) => typeof e.order === "number")
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      const index = sorted.findIndex((e) => e.slug === target);
      if (index < 0) throw new PreviewError(`There's no environment "${target}".`);
      if (index === 0)
        throw new PreviewError(`"${target}" is the first environment; nothing promotes into it.`);
      const previous = String(sorted[index - 1].slug);
      source = `the ${previous} environment`;
      query = new URLSearchParams({ ...filters, environment: previous });
    }

    const commits = await read(
      ctx,
      { api: "mapi", url: `/v1/commits?${query}` },
      "Couldn't list the commits waiting to be promoted.",
    );
    const entries = (Array.isArray(commits.entries) ? commits.entries : []) as {
      commit_message?: string;
      resource?: { type?: string; identifier?: string };
    }[];
    if (!entries.length) {
      return `Promotes commits from ${source} to ${target}, but none are waiting to be promoted${typeof type === "string" ? " for that filter" : ""}.`;
    }
    const more = (commits.page_info as { after?: string } | undefined)?.after
      ? " (at least; showing the first 50)"
      : "";
    const list = entries
      .slice(0, 15)
      .map(
        (c) =>
          `- ${c.resource?.type ?? "resource"} ${c.resource?.identifier ?? ""}${c.commit_message ? `: ${c.commit_message}` : ""}`,
      )
      .join("\n");
    return `Promotes ${entries.length} commit${entries.length === 1 ? "" : "s"}${more} from ${source} to ${target}${target === "production" ? ", changing what users get" : ""}:\n${list}${entries.length > 15 ? "\n- …" : ""}`;
  },

  async rebaseBranch(args) {
    return `Rebases the branch "${args.branch_slug}" onto development, bringing in development's new and updated resources while keeping the branch's own commits.`;
  },
};

function errorResult(message: string): CallToolResult {
  return { content: [{ type: "text", text: message }], isError: true };
}

/**
 * Runs a `<name>_prepare` tool: describes what the action will do (looking up
 * the affected record where it can) and issues a confirmation token for it.
 */
export async function prepareAction(
  tool: RegisteredTool,
  args: Args,
  ctx: ExecutorContext,
): Promise<CallToolResult> {
  const target = tool.prepares as string;
  const describe = DESCRIBE[tool.operationId];
  let summary: string;
  try {
    summary = describe ? await describe(args, ctx, tool) : `Runs ${target}.`;
  } catch (error) {
    if (error instanceof PreviewError) return errorResult(error.message);
    throw error;
  }

  const token = ctx.confirmations.issue(target, args);
  const minutes = Math.round(CONFIRMATION_TTL_MS / 60_000);
  return {
    content: [
      {
        type: "text",
        text: [
          `Confirm before running ${target}:`,
          "",
          summary,
          "",
          `Request: ${tool.method} ${buildPath(tool, args)} with ${JSON.stringify(args)}`,
          "",
          `Show this to the user and ask them to confirm. Only if they do, call ${target} with the same arguments plus "confirmation_token": "${token}". The token works once, for these arguments, for ${minutes} minutes.`,
        ].join("\n"),
      },
    ],
  };
}
