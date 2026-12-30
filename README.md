# Knock MCP Server

Knock's MCP server lets AI coding assistants manage your notification infrastructure — workflows, channels, templates, users, and more — directly from tools like Cursor, Claude Code, and Claude Desktop.

This remote MCP server acts as middleware to the Knock API, authenticated via Knock's OAuth flow and optimized for developer workflows.

## Getting Started

Connect your AI assistant to Knock's MCP server in seconds. No local setup required.

### Cursor

Add the following to your Cursor MCP configuration (`~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "knock": {
      "type": "http",
      "url": "https://mcp.knock.app/mcp"
    }
  }
}
```

### Claude Desktop

Add to your Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "knock": {
      "type": "http",
      "url": "https://mcp.knock.app/mcp"
    }
  }
}
```

On first connection, your browser will open to sign in to Knock and approve the client.

## Capabilities

Each Knock API endpoint is its own tool, generated from the [Management API](https://control.knock.app/v1/openapi) and [public API](https://api.knock.app/v1/openapi) OpenAPI specs, with read-only, destructive and idempotent hints so clients can decide what to confirm. Hand-written tools add documentation search, Knock's hosted agent and `learn`.

Large schemas are trimmed so they fit in clients' context. First by hand, in `src/overrides/`: steps are plain objects, recipients and tenants take compact shapes, and channel data, preferences, conditions and message type fields point elsewhere. `learn` serves topics on working with Knock, with guidance drawn from Knock's agent and CLI skills and full schemas embedded from the specs: `workflows`, `broadcasts`, `guides`, `version-control`, `debugging`, `email-layouts`, `partials`, `message-types`, `conditions`, `preferences`, `channel-data` and `recipients`. Trimmed fields name the topic to read. Topics are [Agent Skills](https://modelcontextprotocol.io/extensions/skills/overview) in [`skills/`](skills), served through a tool for clients that don't support the MCP Skills extension yet, and through the extension itself (`io.modelcontextprotocol/skills`: `skills/list` and `skills/get`, with each file's SHA-256 digest and size) for hosts that do. The same topics are MCP resources at the extension's URIs, `skill://<topic>/SKILL.md`, with files beside them (`skill://workflows/references/WorkflowDelayStep.json`), for clients that attach or read resources; `resources/list` holds each topic's SKILL.md (named after the topic), and files are read through the `skill://{topic}/references/{file}` template. Then, at generation time, any schema still over 9,000 characters has each field over 800 characters summarized: the field is listed as a typed placeholder whose description says to call `get_tool_schema` (and names the `learn` topic, when the field had one). `get_tool_schema` returns the full schema of a tool, a field or a definition, a piece at a time, and calls are still checked against the full schema. Four tools have summarized fields today: `upsert_workflow`, `validate_workflow`, `set_user_channel_data` and `set_object_channel_data`.

The MCP URL decides which tools a connection sees. With no parameters you get every tool listed individually (tools mode), with writes on: about 290 tools and 112K tokens of tool definitions. Clients that search tools rather than load them all (code mode, tool search) don't pay that up front. `mode=exec` lists one `exec` tool instead, which searches, describes and calls every tool for about 4K tokens. Add `split_writes=true` (which implies `mode=exec`) to get `exec_read` and `exec_write` instead, so a client can allow reads and ask before writes; `exec_write` is marked destructive, so clients that honour that ask before every call to it. `toolsets` and `tools` narrow the list; `tools=` on its own means just those tools.

| Parameter       | Values                                                                                           | Default                                       |
| --------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| `toolsets`      | Toolset keys, comma-separated, or `all`                                                          | all, unless `tools` is set                    |
| `tools`         | Tool names, added on top of `toolsets`                                                           | none                                          |
| `exclude_tools` | Tool names, removed last                                                                         | none                                          |
| `readonly`      | `true` or `false`                                                                                | `false`                                       |
| `mode`          | `tools` (one tool per endpoint) or `exec` (one `exec` tool that finds and calls tools on demand) | `tools`, or `exec` when `split_writes` is set |
| `split_writes`  | `true` or `false`: in exec mode, `exec_read` + `exec_write` instead of `exec`                    | `false`                                       |

Irreversible or wide-reaching actions need confirmation: `send_broadcast`, `commit_all_changes`, `promote_all_commits`, `rebase_branch`, and deleting users, objects and tenants (single and bulk). Each has a read-only `<name>_prepare` tool that looks up what will be affected and returns a summary and a `confirmation_token`; the tool itself only runs with that token. The token is signed, not stored: it is tied to the caller's credential, the tool, its exact arguments and the summary, and lasts 15 minutes. Before the tool runs it builds the summary again and refuses if it changed, for example when there are new commits to promote. That refuses most repeats too, but the token isn't strictly single-use: `commit_all_changes`, `rebase_branch` and the bulk deletes can run again with it until it expires. Clients can allow the prepare step freely and still ask before the action.

Each parameter also works as a header (`X-Knock-Toolsets`, `X-Knock-Tools`, `X-Knock-Exclude-Tools`, `X-Knock-Readonly`, `X-Knock-Mode`, `X-Knock-Split-Writes`); the query string wins when both are set. Changing them means editing the URL and reconnecting.

```
https://mcp.knock.app/mcp                                          # everything, listed (~112K tokens)
https://mcp.knock.app/mcp?toolsets=workflows,version_control&readonly=true   # those toolsets, listed
https://mcp.knock.app/mcp?mode=exec                                # everything, through exec (~4K tokens)
```

Toolsets: Management API `workflows`, `goals`, `broadcasts`, `guides`, `analytics`, `content`, `version_control`, `channels`, `data_sources`, `preference_center`, `account`; public API `recipients`, `messages`, `workflow_runs`, `guide_engagement`, `providers`, `bulk_operations`; hand-written `docs` and `agent`. The `agent` toolset has `start_agent_session`, which hands a request to Knock's hosted agent, and `analytics_query`, which asks the agent a question about message volume, delivery or engagement for a workflow, broadcast or guide, or about goal completions. For plain counts the `analytics` toolset's tools answer directly, without an agent run. Both are polled with `get_agent_session`, and `stop_agent_session` stops a run; selecting either one brings both along. A client that supports the [MCP Tasks extension](https://modelcontextprotocol.io/extensions/tasks) (`io.modelcontextprotocol/tasks`, protocol 2026-07-28) instead gets a task back when a run takes longer than a few seconds. It follows the run with `tasks/get` and stops it with `tasks/cancel`, so the model doesn't poll. The task ID names the agent session, so nothing is stored in the worker. `analytics_query` runs in the agent's default mode, because its read-only Ask mode can't run the analytics commands, so it's marked as a write tool and readonly connections hide it. Every generated tool is listed in [docs/tools-mapi.md](docs/tools-mapi.md) and [docs/tools-api.md](docs/tools-api.md).

Public API tools take an optional `environment` argument. The server exchanges your session for that environment's secret key and never shows the key to the model.

URLs that pick v1 tool groups (`groups=debug,documentation`, with `mapi=read` for read-only code mode) keep those tools until the URL sets a v2 parameter; the code-mode group maps to exec mode with `split_writes`. Groups keep v1's write access: only the write groups' own toolsets (and the Management API, for read-write code mode) can change data. `mapi=read` alone makes the session read-only unless the URL sets `readonly`. A sign-in approved for read access only hides every tool that changes data, whatever the URL says, and the Knock agent runs in Ask mode, so `start_agent_session` stays and `analytics_query` is hidden. Tool names, `learn` topics and file names ignore case and treat hyphens and underscores alike (`list-workflows` runs `list_workflows`), and a near miss (`list_workflow`, `workflow_list`) gets the closest names plus how to reach the first. `learn` also takes `search` with keywords and lists the topics and files that cover them, best first. In exec mode, `search` ranks plain words by relevance or, when the query has `| ( ) [ ] * + ^ $`, or is a single word with `- . ?`, matches it as a case-insensitive pattern (up to 100 characters, against names, titles and the start of descriptions) (`user-preference`, `^(get|list)_message`); `tools` lists every tool name by toolset. Calls to v1 tool names that v2 renamed or merged (`execute_mapi_write`, `upsert_user`, the `upsert_workflow_*_step` tools, …) get an answer naming the new tool and how to reach it from that connection, instead of "not found"; so do calls to real tools the connection doesn't have. The table is `V1_TOOL_REDIRECTS` in [src/tools/redirects.ts](src/tools/redirects.ts).

Results are compact JSON without null fields, kept under about 6K tokens without breaking the JSON: a page keeps fewer entries, then long strings are cut and marked. Lists of workflows, broadcasts, guides, partials, layouts and message types leave out the bodies (steps, templates, content), which come from the `get_` tool. Paginated results say which `after` cursor gets the next page. Results for workflows, broadcasts, guides, layouts, partials, message types, commits, and (when `environment` is given) users, objects, tenants and messages include a `dashboard_url`. Public API results and inbound source events are wrapped in `<untrusted-data>` tags, because they hold values written by your application's users, so the model treats them as data rather than instructions.

Requests are retried for up to 10 seconds: a 429 after its `Retry-After` (or a short backoff), and a GET that got no response. Writes that got no response aren't retried, because they may have been applied; the result says to read the resource back first. A GET that returns 404 comes back as a normal "not found" result. Other errors end with a hint, such as which `learn` topic covers a request Knock rejected as invalid, or the request id of a server error. See [src/http/errors.ts](src/http/errors.ts).

## Authentication

Interactive clients should use **OAuth 2.1 + PKCE** via Knock's AuthKit. When you first connect, you'll be directed to sign in and approve the client. The MCP server exchanges tokens with Knock's API on your behalf.

### Service token (CI / headless)

For environments that cannot complete a browser OAuth flow (CI, unattended agents), you can pass a Knock [service token](https://docs.knock.app/developer-tools/service-tokens) (`knock_st_…`) as a bearer credential. MCP clients that set `Authorization` skip OAuth.

This is token passthrough: the same Management API token authenticates the MCP session and outbound Knock calls. It is a CI/headless compatibility path, not MCP-conformant OAuth. Prefer OAuth for interactive use. A service token is a high-privilege account credential — treat it like a secret, and use a scoped token when you can.

```json
{
  "mcpServers": {
    "knock": {
      "url": "https://mcp.knock.app/mcp",
      "headers": {
        "Authorization": "Bearer ${KNOCK_SERVICE_TOKEN}"
      }
    }
  }
}
```

Service-token sessions use the same URL parameters and defaults as OAuth sessions; set them in the URL or as headers. Least privilege comes from the token's Management API scopes.

## Self-Hosting & Local Development

If you need to run the MCP server yourself (e.g. for development or custom deployments), read on.

### Prerequisites

- [Node.js](https://nodejs.org) 26.x (see `.tool-versions`)
- A [Cloudflare account](https://dash.cloudflare.com/sign-up) with Workers enabled
- A Knock account with AuthKit configured

### 1. Install dependencies

```bash
npm install
```

The root [`.npmrc`](.npmrc) sets `legacy-peer-deps=true` because `agents` declares optional peer packages (for example `ai`) that this Worker does not use. `@modelcontextprotocol/server` is pinned to the version `agents` requires.

### 2. Create a KV namespace

```bash
wrangler kv namespace create OAUTH_KV
```

Copy the returned `id` into `wrangler.jsonc`:

```jsonc
"kv_namespaces": [
  {
    "binding": "OAUTH_KV",
    "id": "your-namespace-id-here"
  }
]
```

### 3. Configure environment variables

```bash
cp .dev.vars.example .dev.vars
```

| Variable                    | Description                                                                                                           |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `KNOCK_AUTH_URL`            | Your Knock AuthKit domain (e.g. `https://your-app.authkit.app`)                                                       |
| `KNOCK_CONTROL_URL`         | Management API control plane (e.g. `https://control.knock.app`) — Management API tools and API key exchange           |
| `KNOCK_API_URL`             | Public API (e.g. `https://api.knock.app`) — public API tools                                                          |
| `KNOCK_DASHBOARD_URL`       | Knock dashboard (e.g. `https://dashboard.knock.app`) for `dashboard_url` links in tool results; unset turns links off |
| `KNOCK_EU1_*`               | `KNOCK_EU1_CONTROL_URL`, `KNOCK_EU1_API_URL`, `KNOCK_EU1_DASHBOARD_URL`: the same for eu1 accounts                    |
| `KNOCK_OAUTH_CLIENT_SECRET` | Authenticates the worker to Control's token exchange; must match Control's `MCP_OAUTH_CLIENT_SECRET`                  |
| `CONFIRMATION_SIGNING_KEY`  | Signs confirmation tokens; a random 32-byte hex string. Without it, tools that need confirmation refuse to run        |
| `DEV_ORIGIN`                | Set to `http://localhost:8788` for local dev only                                                                     |
| `POSTHOG_PROJECT_TOKEN`     | PostHog project token (`phc_…`) for MCP analytics; leave unset to disable analytics                                   |
| `POSTHOG_HOST`              | PostHog ingestion host; defaults to `https://us.i.posthog.com` (use `https://eu.i.posthog.com` for EU projects)       |
| `SENTRY_DSN`                | Sentry DSN for error reporting; leave blank to disable                                                                |
| `INFRA_ENV`                 | Tag attached to Sentry events (`development`, `staging`, `production`)                                                |

Production URLs are set in [`wrangler.jsonc`](wrangler.jsonc) under `vars`. Override them
for other deployment environments as needed.

**`CONFIRMATION_SIGNING_KEY` must be a Wrangler secret** — do not add it to `vars`. Cloudflare rejects the same binding name as both a var and a secret. Use a random 32-byte hex value (e.g. `openssl rand -hex 32`); changing it only means that confirmations in progress have to be prepared again:

```bash
wrangler secret put CONFIRMATION_SIGNING_KEY
```

**`SENTRY_DSN` should be a Wrangler secret** in any environment where errors are reported:

```bash
wrangler secret put SENTRY_DSN
```

**`POSTHOG_PROJECT_TOKEN` should be a Wrangler secret**. When configured, the server
records tool-call, resource-read and feedback events (including error state) and
attributes them to the authenticated Knock user or service-token account:

```bash
wrangler secret put POSTHOG_PROJECT_TOKEN
```

MCP analytics is disabled when the token is absent. The instrumentation adds analytics-only
arguments to tool schemas for the agent's model and a conversation ID. Detailed exception autocapture is disabled because Sentry is the source of truth
for errors. Events carry metadata only: tool name, client, duration, success or error type,
argument names, and the byte sizes of the arguments and result (`mcp_arguments_bytes`,
`mcp_response_bytes`). Tool arguments, results, error messages and the agent's stated intent are
never sent, because they hold customers' recipient data (`stripContent` in
[src/posthog.ts](src/posthog.ts)).

The instrumentation also adds a `send_feedback` tool (PostHog's `collectFeedback`), where
agents report a missing capability, a tool that failed or confused them, or something that
worked well. Each report is recorded in PostHog as a `$mcp_feedback` event and sent to Knock's
feedback endpoint (`POST /v1/feedback`) with the session's credentials; if Knock rejects it,
the PostHog event is still recorded and the failure goes to Sentry. The mapping is in
[src/feedback.ts](src/feedback.ts). Without `POSTHOG_PROJECT_TOKEN`, the server registers its own
`send_feedback` with the same arguments, which sends reports to Knock only.

The generated [`worker-configuration.d.ts`](worker-configuration.d.ts) (from `wrangler types`) types `Env` including secrets such as `KNOCK_OAUTH_CLIENT_SECRET`, `CONFIRMATION_SIGNING_KEY` and `POSTHOG_PROJECT_TOKEN`, plus optional `.dev.vars` entries. See [`src/env.d.ts`](src/env.d.ts) for notes. You do not need a production `DEV_ORIGIN` unless you use the same origin-rewrite pattern as local dev.

### 4. Run locally

```bash
npm run dev
```

The worker serves MCP at `http://localhost:8788/mcp`. Ensure `.dev.vars` sets `DEV_ORIGIN=http://localhost:8788` so OAuth redirects and metadata match your machine.

### 4b. Debug with MCP Inspector

The repo includes [`mcp-inspector.json`](mcp-inspector.json), which points the [MCP Inspector](https://github.com/modelcontextprotocol/inspector) at your local Streamable HTTP endpoint.

1. **Terminal A** — run the worker:

   ```bash
   npm run dev
   ```

2. **Terminal B** — start the inspector (installs via devDependency on first `npm install`):

   ```bash
   npm run inspector
   ```

3. Open **http://localhost:6274** in your browser. The UI should open with **Streamable HTTP** and `http://localhost:8788/mcp` already selected (from the config).

4. Click **Connect** and sign in to Knock through AuthKit when prompted.

The inspector also runs an MCP proxy on **http://localhost:6277** by default. Override ports if needed, for example:

```bash
CLIENT_PORT=8080 SERVER_PORT=9000 npm run inspector
```

**Note:** `@modelcontextprotocol/inspector` currently recommends **Node.js 22.7.5+**; use a recent Node version for the inspector UI.

### 5. Deploy

```bash
npm run deploy
```

This deploys to Cloudflare Workers. Update `wrangler.jsonc` with your custom domain:

```jsonc
"routes": [
  {
    "pattern": "mcp.your-domain.com",
    "custom_domain": true
  }
]
```

### Regions

`mcp.knock.app` is the MCP URL for every Knock region. It serves us1 accounts itself and hands eu1 accounts' requests, untouched, to a separate eu1 deployment (`knock-mcp-eu1` on `mcp.eu.knock.app`) over the `EU1_MCP` service binding. The eu1 deployment checks the token again, keeps its own KV namespace and sends analytics to PostHog EU, so no eu1 account data is cached in the US deployment. AuthKit tokens name their region in the `urn:knock:account` claim; service tokens don't, so the US deployment asks us1 Control first and passes a token it rejects to eu1. It then remembers, for 15 minutes and by the token's hash only, to send that token straight to eu1.

Deploy the eu1 deployment before the US one, since the service binding needs it to exist:

```bash
npx wrangler deploy --env eu1
npx wrangler secret put KNOCK_OAUTH_CLIENT_SECRET --env eu1   # eu1 Control's MCP_OAUTH_CLIENT_SECRET
npx wrangler secret put CONFIRMATION_SIGNING_KEY --env eu1
npx wrangler secret put POSTHOG_PROJECT_TOKEN --env eu1       # the PostHog EU project's token
npx wrangler secret put SENTRY_DSN --env eu1
npm run deploy
```

Local dev (`DEV_ORIGIN` set) serves every region from one `wrangler dev`, whatever `KNOCK_SERVED_SITES` says.

### v2 beside v1 (mcp-v2.knock.app)

The `v2` and `v2-eu1` environments in `wrangler.jsonc` run this worker at
`https://mcp-v2.knock.app/mcp` against production, while `mcp.knock.app` keeps serving v1. They
mirror production: `knock-mcp-v2` serves us1 and forwards eu1 accounts to `knock-mcp-v2-eu1`
(`mcp-v2.eu.knock.app`). `MCP_PUBLIC_ORIGIN` names the URL that fronts both, so the eu1
deployment accepts tokens issued for `mcp-v2.knock.app` and region errors point there. Each gets
its own KV namespace on the first deploy. Set their secrets, then deploy (eu1 first):

```bash
for env in v2-eu1 v2; do
  wrangler secret put KNOCK_OAUTH_CLIENT_SECRET --env $env
  wrangler secret put CONFIRMATION_SIGNING_KEY --env $env
  wrangler secret put SENTRY_DSN --env $env              # optional
  wrangler secret put POSTHOG_PROJECT_TOKEN --env $env   # optional; the EU project for v2-eu1
done
npm run deploy:v2
```

### Development deployment

`npm run deploy:dev` deploys the `dev` environment in `wrangler.jsonc` to
`https://mcp.knock-dev.app/mcp`. It uses the development AuthKit environment and us1-dev and
eu1-dev Control. Set its token exchange secret, which must match `MCP_OAUTH_CLIENT_SECRET` on
us1-dev and eu1-dev Control:

```bash
wrangler secret put KNOCK_OAUTH_CLIENT_SECRET --env dev
wrangler secret put CONFIRMATION_SIGNING_KEY --env dev
```

## Architecture

```
MCP Client (e.g. Cursor, Claude Desktop)
    │
    │  OAuth 2.1 + PKCE with Knock AuthKit (signin.knock.app)
    ▼  AuthKit access token as a bearer
Cloudflare Worker (this repo) — resource server
    │  ├─ /mcp                                      — MCP endpoint (stateless)
    │  ├─ /.well-known/oauth-protected-resource     — points clients at AuthKit
    │       one generated tool per endpoint plus get_tool_schema (tools mode) or exec (exec mode)
    │       search_documentation, learn, start_agent_session, analytics_query, get_agent_session, stop_agent_session
    │
    ▼
Knock Management API (control.knock.app) and other Knock APIs
```

The worker is deployed on Cloudflare Workers and serves MCP 2026-07-28 and the 2025-era protocols from one stateless endpoint: each request builds its own server from its URL and grant. Isolates keep exchanged API keys and account slugs for up to 5 minutes, under a hash of the credential they belong to, and nothing else lasts between requests. The `KnockMCP` Durable Object that used to hold sessions is empty, and stays only so a rollback works. It is an OAuth resource server only: MCP clients register, sign in and consent with AuthKit directly, and the worker swaps each AuthKit token for a short-lived Control token (RFC 8693 token exchange). Tools are generated by `npm run generate` into `src/generated/` from the OpenAPI specs, which are fetched on demand from `control.knock.app/v1/openapi` and `api.knock.app/v1/openapi` and never committed: only the output is, so every change clients see, from a spec or an override, shows up as a diff to it. [`src/generated/specs.lock.json`](src/generated/specs.lock.json) records each spec's source and hash, and a run says which specs changed since the last one. Set `KNOCK_MAPI_OPENAPI_URL` or `KNOCK_API_OPENAPI_URL` to generate from another copy, as a URL or a local path, in JSON or YAML. Hand-tuned changes (renames, descriptions, hints, toolsets, schema trims) live in [`src/overrides/`](src/overrides) and are applied by the generator, which then summarizes what is still large ([`src/registry/summarize.ts`](src/registry/summarize.ts)), so each file in `src/generated/` is a tool exactly as clients see it. A summarized tool keeps its full schema too, and the definitions it uses are written once per API in `src/generated/defs/`. `npm run generate:check` renders the tools without writing them and fails if `src/generated/` differs; it fetches the specs, so it needs network. Write tools only ship once an override reviews their hints. The generator also bundles [`skills/`](skills): a `SKILL.md` can embed spec schemas with `<!-- schema: api PreferenceSetRequest -->` or write one file per union variant with `<!-- schema-files: mapi WorkflowStep -->` (narrowed with `| only ...`), so embedded shapes stay in sync with the API; `<!-- include: workflows/references/email.md -->` shares one file between topics. Each topic follows the Agent Skills layout: `SKILL.md` plus supporting files in `references/` (the generator rejects anything else), and SKILL.md links them by path, e.g. `[email.md](references/email.md)`; schema files are written to `references/` too.

## License

MIT — see [LICENSE](LICENSE).
