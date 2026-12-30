import type { JsonSchema } from "../registry/types";
import { loosen, loosenDefs, loosenPresentDefs, replaceRefUnions } from "./schema";
import { environmentLabel, mapiQuery, path, ConfirmationError, text } from "./confirmations";
import { HINTS, type Overrides } from "./types";

const WORKFLOW_STEP =
  "A workflow step object; its fields depend on the step type. Call learn with topic \"workflows\" for each type's schema, start from an existing workflow's steps (get_workflow), and check changes with validate_workflow before saving. For multi-step edits, prefer start_agent_session.";

const BROADCAST_STEP =
  "A broadcast step object (channel, branch, delay or random cohort step); its fields depend on the step type. Call learn with topic \"workflows\" for each type's schema, start from an existing broadcast's steps (get_broadcast), and check changes with validate_broadcast before saving.";

const trimWorkflowSteps = (schema: Parameters<typeof loosenDefs>[0]) =>
  loosenDefs(schema, { WorkflowStep: WORKFLOW_STEP });

const trimBroadcastSteps = (schema: Parameters<typeof loosen>[0]) =>
  loosen(schema, "/properties/broadcast/properties/steps/items", BROADCAST_STEP);

const MESSAGE_TYPE_FIELD = {
  type: "object",
  additionalProperties: true,
  description:
    'A field: key, label, type (text, textarea, markdown, boolean, select, multi_select, number, color, image, url, button, json or list) and settings, which depend on the type. Call learn with topic "message-types" for every field type\'s schema.',
};

/** Conditions recur across workflows, steps, guides, goals and reusable requests. */
const CONDITION_DEFS: Record<string, string> = {
  Condition:
    'A condition: variable, operator and argument, e.g. {"variable": "recipient.plan", "operator": "equal_to", "argument": "pro"}. Call learn with topic "conditions" for every operator.',
  ConditionGroup:
    'A condition group: {"all": [conditions]} when every condition must be met, or {"any": [conditions or {"all": [...]} groups]} when one must. Call learn with topic "conditions" for the condition shape and every operator.',
};

/**
 * Runs on every Management API tool before its own override, so new
 * endpoints are trimmed too:
 * - message types and partials repeat an inline union of 13 field types
 *   (~10K characters), swapped for one loose field naming the message-types topic;
 * - Condition and ConditionGroup are loosened to point at the conditions topic.
 */
export function trimMapiSchema(schema: JsonSchema): JsonSchema {
  const fields = replaceRefUnions(
    schema,
    (name) => /^MessageType[A-Za-z]+Field$/.test(name),
    MESSAGE_TYPE_FIELD,
  );
  return loosenPresentDefs(fields, CONDITION_DEFS);
}

/**
 * Management API overrides, keyed by generated name.
 * Every write tool needs an entry with `annotations`: that entry is the
 * review that lets it ship. HINTS documents the reviewed classification.
 */
export const mapiOverrides: Overrides = {
  // Excluded until we decide agents should use it.
  create_feedback: { exclude: true },

  // Heavy schemas: trimmed for tools mode; exec mode serves the full schema.
  upsert_workflow: {
    description:
      'Create or update a workflow. Steps are passed as plain objects here: call learn with topic "workflows" for each step type\'s schema, triggers and testing, start from an existing workflow\'s steps (get_workflow), and run validate_workflow first. Saving creates a draft; only set commit when the user asks (learn topic "version-control"). For multi-step edits prefer start_agent_session.',
    annotations: HINTS.overwrites,
    inputSchema: trimWorkflowSteps,
  },
  validate_workflow: { inputSchema: trimWorkflowSteps },
  upsert_broadcast: {
    description:
      'Updates a broadcast of a given key, or creates a new one if it does not yet exist. This saves a draft and sends nothing; send it with send_broadcast. Without target_audience_key the broadcast goes to every user in the environment. Call learn with topic "broadcasts" for the lifecycle, allowed step types and templates.',
    annotations: HINTS.overwrites,
    inputSchema: trimBroadcastSteps,
  },
  validate_broadcast: { inputSchema: trimBroadcastSteps },
  preview_template: {
    inputSchema: (schema) =>
      loosen(
        schema,
        "/properties/template",
        "The template content to preview, shaped like the template of a channel step for channel_type (e.g. an email template has subject and visual_blocks or html_body).",
      ),
  },

  // Renamed so it isn't mistaken for the public API's trigger_workflow.
  run_workflow: {
    name: "run_test_workflow",
    description:
      "Test-run a workflow's current version, including uncommitted changes, in an environment with the recipients (up to 5) and data you pass. The run is real: it sends to those recipients. To trigger a workflow from your application's point of view, use trigger_workflow.",
    annotations: HINTS.acts,
  },

  // Renamed so it isn't mistaken for send_broadcast, which sends to the whole audience.
  run_broadcast: {
    name: "run_test_broadcast",
    description:
      "Test-run the current version of a broadcast for one recipient without publishing or sending it. The run is real: it sends to that recipient unless settings.sandbox_mode is true. To send the broadcast to its audience, use send_broadcast.",
    annotations: HINTS.acts,
  },

  // Sends, runs, promotes, commits, discards.
  cancel_broadcast: { annotations: HINTS.acts },
  commit_all_changes: {
    description:
      'Commit all changes across all resources in the given environment. Without resource_type (and resource_id) it commits every uncommitted change in the environment, including other people\'s, so scope it and ask the user first. When writes are limited to development, this endpoint accepts the development environment. Learn topic "version-control" covers what to commit and in what order.',
    annotations: HINTS.acts,
    confirm: {
      async summary(args) {
        const type = args.resource_type;
        const types = Array.isArray(type) ? type.join(", ") : text(type);
        const scope = types
          ? `uncommitted changes to ${types}${text(args.resource_id) ? ` "${args.resource_id}"` : ""}`
          : "EVERY uncommitted change, across all resources and including other people's work,";
        const where = text(args.branch) ? `the branch "${args.branch}"` : environmentLabel(args);
        return `Commits ${scope} in ${where}, publishing them there.`;
      },
    },
  },
  discard_email_layout_changes: { annotations: HINTS.acts },
  discard_audience_changes: { annotations: HINTS.acts },
  discard_guide_changes: { annotations: HINTS.acts },
  discard_message_type_changes: { annotations: HINTS.acts },
  discard_reusable_request_changes: { annotations: HINTS.acts },
  discard_partial_changes: { annotations: HINTS.acts },
  discard_translation_changes: { annotations: HINTS.acts },
  discard_workflow_changes: { annotations: HINTS.acts },
  promote_all_commits: {
    description:
      'Promote all changes across all resources to the target environment from its preceding environment, unless scoped with resource_type and resource_id. Promoting to production changes what users get, so confirm with the user first. With to_environment "development" and a branch, this merges the branch. Learn topic "version-control".',
    annotations: HINTS.acts,
    confirm: {
      // Lists the commits that would move: from the previous environment, or from the branch being merged.
      async summary(args, tools) {
        const target = String(args.to_environment);
        const filters: Record<string, string> = { promoted: "false", limit: "50" };
        if (text(args.resource_id)) filters.resource_id = String(args.resource_id);
        // resource_type may be one type or several; several go as resource_type[] like the SDKs send them.
        const types = Array.isArray(args.resource_type)
          ? args.resource_type.map(String)
          : typeof args.resource_type === "string"
            ? [args.resource_type]
            : [];
        const withTypes = (query: URLSearchParams) => {
          if (types.length === 1) query.set("resource_type", types[0]);
          else for (const type of types) query.append("resource_type[]", type);
          return query;
        };

        let source: string;
        let query: URLSearchParams;
        if (target === "development") {
          const branch = text(args.branch);
          if (!branch)
            throw new ConfirmationError("Promoting to development merges a branch: pass branch.");
          source = `the branch "${branch}"`;
          query = withTypes(
            new URLSearchParams({ ...filters, environment: "development", branch }),
          );
        } else {
          const environments = await tools.read(
            { api: "mapi", url: "/v1/environments" },
            "Couldn't list the account's environments.",
          );
          const sorted = ((environments.entries ?? []) as { slug?: string; order?: number }[])
            .filter((e) => typeof e.order === "number")
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
          const index = sorted.findIndex((e) => e.slug === target);
          if (index < 0) throw new ConfirmationError(`There's no environment "${target}".`);
          if (index === 0)
            throw new ConfirmationError(
              `"${target}" is the first environment; nothing promotes into it.`,
            );
          const previous = String(sorted[index - 1].slug);
          source = `the ${previous} environment`;
          query = withTypes(new URLSearchParams({ ...filters, environment: previous }));
        }

        const commits = await tools.read(
          { api: "mapi", url: `/v1/commits?${query}` },
          "Couldn't list the commits waiting to be promoted.",
        );
        const entries = (commits.entries ?? []) as {
          id?: string;
          commit_message?: string;
          resource?: { type?: string; identifier?: string };
        }[];
        if (!entries.length) {
          return `Promotes commits from ${source} to ${target}, but none are waiting to be promoted.`;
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
        const effect = target === "production" ? ", changing what users get" : "";
        return {
          text: `Promotes ${entries.length} commit${entries.length === 1 ? "" : "s"}${more} from ${source} to ${target}${effect}:\n${list}${entries.length > 15 ? "\n- …" : ""}`,
          // Commits come newest first, so one added after the user confirmed always shows up here.
          covers: entries.map((c) => c.id ?? ""),
        };
      },
    },
  },
  promote_one_commit: { annotations: HINTS.acts },
  rebase_branch: {
    annotations: HINTS.acts,
    confirm: {
      async summary(args) {
        return `Rebases the branch "${args.branch_slug}" onto development, bringing in development's new and updated resources while keeping the branch's own commits.`;
      },
    },
  },
  rehearse_source: { annotations: HINTS.acts },
  retry_warehouse_sync_delivery: { annotations: HINTS.acts },
  // Commits a new version, discarding the resource's uncommitted changes.
  revert_commit: { annotations: HINTS.acts },
  reset_preference_center: { annotations: HINTS.acts },
  run_warehouse_sync: { annotations: HINTS.acts },
  send_broadcast: {
    description:
      "Sends a broadcast immediately or schedules it to send at a future time (send_at, ISO 8601 UTC, at least 60 seconds ahead). It messages the broadcast's whole audience, or every user when it has no target_audience_key, and can't be undone, so confirm with the user first. Only a draft can be sent; cancel_broadcast returns a scheduled one to draft.",
    annotations: HINTS.acts,
    confirm: {
      // Names the audience, and warns loudly when there isn't one: then it reaches every user.
      async summary(args, tools) {
        const key = String(args.broadcast_key);
        const broadcast = await tools.read(
          { api: "mapi", url: `${path("v1", "broadcasts", key)}${mapiQuery(args)}` },
          `There's no broadcast "${key}" in ${environmentLabel(args)}.`,
        );
        const audience = text(broadcast.target_audience_key);
        const lines = [
          `Sends the broadcast "${text(broadcast.name) ?? key}" ${text(args.send_at) ? `at ${args.send_at}` : "now"} to ${
            audience
              ? `members of the audience "${audience}"`
              : "EVERY user in the environment (it has no target audience)"
          }, in ${environmentLabel(args)}. Sending can't be undone.`,
        ];
        if (broadcast.status && broadcast.status !== "draft") {
          lines.push(
            `Its status is ${broadcast.status}; only a draft can be sent, so this will fail.`,
          );
        }
        return lines.join("\n");
      },
    },
  },

  // Archive and delete.
  archive_asset: { annotations: HINTS.overwrites },
  archive_audience: { annotations: HINTS.overwrites },
  archive_broadcast: { annotations: HINTS.overwrites },
  archive_email_layout: { annotations: HINTS.overwrites },
  archive_goal: { annotations: HINTS.overwrites },
  archive_guide: { annotations: HINTS.overwrites },
  archive_message_type: { annotations: HINTS.overwrites },
  archive_partial: { annotations: HINTS.overwrites },
  archive_reusable_request: { annotations: HINTS.overwrites },
  archive_translation: { annotations: HINTS.overwrites },
  archive_warehouse: { annotations: HINTS.overwrites },
  archive_warehouse_sync: { annotations: HINTS.overwrites },
  archive_webhook: { annotations: HINTS.overwrites },
  archive_workflow: { annotations: HINTS.overwrites },
  delete_branch: { annotations: HINTS.overwrites },
  delete_channel_group: { annotations: HINTS.overwrites },
  // Account-wide and permanent: the channel can't be restored and its key can't be reused.
  delete_channel: {
    annotations: HINTS.overwrites,
    confirm: {
      async summary(args) {
        return `Archives the channel "${args.channel_key}" in every environment. Steps that already use it keep working, but it can't be chosen for new steps, it can't be restored, and its key can't be used again.`;
      },
    },
  },
  delete_domain: { annotations: HINTS.overwrites },
  // Revokes every API key in the environment and deletes its branches, with no way back.
  delete_environment: {
    annotations: HINTS.overwrites,
    confirm: {
      async summary(args) {
        return `Deletes the environment "${args.environment_slug}" and all of its branches, and revokes every API key in it, so integrations using those keys stop working. It can't be restored.`;
      },
    },
  },
  delete_preference_category: { annotations: HINTS.overwrites },
  // Deletes the source from every environment, and its events stop triggering workflows.
  delete_source: {
    annotations: HINTS.overwrites,
    confirm: {
      async summary(args) {
        return `Deletes the source "${args.key}" from every environment in the project. Its event mappings are deactivated, so its events stop triggering workflows. It can't be restored.`;
      },
    },
  },
  delete_tag: { annotations: HINTS.overwrites },
  delete_variable: { annotations: HINTS.overwrites },
  detach_goal: { annotations: HINTS.overwrites },
  remove_member: { annotations: HINTS.overwrites },
  revoke_api_key: {
    annotations: HINTS.overwrites,
    confirm: {
      async summary(args) {
        return `Permanently revokes the API key "${args.id}". It stops working immediately, so any integration still using it will fail. It can't be restored.`;
      },
    },
  },

  // Activation changes what runs in an environment, so it counts as destructive.
  activate_guide: { annotations: HINTS.overwrites },
  activate_workflow: { annotations: HINTS.overwrites },
  // Every email step without its own layout uses the default, right away and with no commit.
  set_default_email_layout: { annotations: HINTS.overwrites },

  // Reversible: restores or links without losing data.
  attach_goal: { annotations: HINTS.reversible },
  // Starts a DNS check; repeating it returns the domain unchanged.
  verify_domain: { annotations: HINTS.reversible },
  // Records the connection's status; changes no data.
  test_warehouse_connection: { annotations: HINTS.reversible },
  unarchive_audience: { annotations: HINTS.reversible },
  unarchive_broadcast: { annotations: HINTS.reversible },
  unarchive_email_layout: { annotations: HINTS.reversible },
  unarchive_guide: { annotations: HINTS.reversible },
  unarchive_message_type: { annotations: HINTS.reversible },
  unarchive_partial: { annotations: HINTS.reversible },
  unarchive_reusable_request: { annotations: HINTS.reversible },
  unarchive_translation: { annotations: HINTS.reversible },
  unarchive_workflow: { annotations: HINTS.reversible },

  // Creates.
  clone_goal: { annotations: HINTS.creates },
  create_asset: { annotations: HINTS.creates },
  create_branch: { annotations: HINTS.creates },
  create_environment: { annotations: HINTS.creates },
  create_webhook: { annotations: HINTS.creates },
  request_asset_upload: { annotations: HINTS.creates },

  // Upserts and updates replace the stored resource.
  update_environment: { annotations: HINTS.overwrites },
  // Applies to the environment at once, production included, with no commit.
  update_guide_group: { annotations: HINTS.overwrites },
  update_warehouse_sync_settings: { annotations: HINTS.overwrites },
  update_webhook: { annotations: HINTS.overwrites },
  upsert_audience: { annotations: HINTS.overwrites },
  // Name, description and visibility change in every environment at once, with no commit.
  upsert_channel: { annotations: HINTS.overwrites },
  upsert_channel_group: { annotations: HINTS.overwrites },
  upsert_domain: { annotations: HINTS.overwrites },
  upsert_email_layout: {
    description:
      'Updates an email layout, or creates a new one if it does not yet exist. html_layout and text_layout must both contain {{ content }}, where each email\'s body goes. The write targets the environment in the request; when writes are limited to development, it accepts development unless force is set. Call learn with topic "email-layouts".',
    annotations: HINTS.overwrites,
  },
  upsert_environment_defaults: { annotations: HINTS.overwrites },
  upsert_goal: { annotations: HINTS.overwrites },
  upsert_guide: {
    description:
      'Updates a guide of a given key, or creates a new one if it does not yet exist. A guide reaches users only once committed and active (activate_guide). The write targets the environment in the request; when writes are limited to development, it accepts development unless force is set. Call learn with topic "guides" for steps, values, targeting and showing guides from workflows.',
    annotations: HINTS.overwrites,
  },
  upsert_message_type: { annotations: HINTS.overwrites },
  upsert_partial: {
    description:
      'Updates a partial of a given key, or creates a new one if it does not yet exist. Partials render in their own scope: they only see the arguments passed to them and vars, not data or recipient. The write targets the environment in the request; when writes are limited to development, it accepts development unless force is set. Call learn with topic "partials".',
    annotations: HINTS.overwrites,
  },
  upsert_preference_category: { annotations: HINTS.overwrites },
  upsert_preference_center: { annotations: HINTS.overwrites },
  upsert_reusable_request: { annotations: HINTS.overwrites },
  upsert_schema: { annotations: HINTS.overwrites },
  upsert_source: { annotations: HINTS.overwrites },
  upsert_tag: { annotations: HINTS.overwrites },
  upsert_translation: { annotations: HINTS.overwrites },
  upsert_variable: { annotations: HINTS.overwrites },
  upsert_warehouse: { annotations: HINTS.overwrites },
  upsert_warehouse_sync: { annotations: HINTS.overwrites },

  // Lists are an index: the bodies (steps, templates, content) of a full page run to tens of
  // thousands of tokens, so they come from the get_ tool for one resource.
  list_workflows: { response: { omit: ["entries.steps", "entries.trigger_data_json_schema"] } },
  list_broadcasts: { response: { omit: ["entries.steps"] } },
  list_guides: { response: { omit: ["entries.steps"] } },
  list_partials: { response: { omit: ["entries.content", "entries.input_schema"] } },
  list_email_layouts: { response: { omit: ["entries.html_layout", "entries.text_layout"] } },
  list_message_types: { response: { omit: ["entries.variants", "entries.preview"] } },

  // Inbound events and their logs carry payloads from outside the account.
  list_source_events: { response: { untrusted: true } },
  list_source_logs: { response: { untrusted: true } },
  // Request and response bodies come from the account's own API callers.
  get_api_log: { response: { untrusted: true } },
  list_api_logs: { response: { untrusted: true } },
};
