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

Large schemas are trimmed so they fit in clients' context: steps are plain objects, recipients and tenants take compact shapes, and channel data, preferences, conditions and message type fields point elsewhere. `learn` serves topics on working with Knock, with guidance drawn from Knock's agent and CLI skills and full schemas embedded from the specs: `workflows`, `broadcasts`, `guides`, `version-control`, `debugging`, `email-layouts`, `partials`, `message-types`, `conditions`, `preferences`, `channel-data` and `recipients`. Trimmed fields name the topic to read. Topics are [Agent Skills](https://modelcontextprotocol.io/extensions/skills/overview) in [`skills/`](skills), served through a tool because most clients don't support the MCP Skills extension yet.

The MCP URL decides which tools a connection sees. With no parameters you get the core toolsets (`workflows`, `version_control`, `docs`, `agent`) with writes on.

| Parameter       | Values                                                                                                      | Default                        |
| --------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `toolsets`      | Toolset keys, comma-separated, or `all`                                                                     | `workflows,commits,docs,agent` |
| `tools`         | Tool names, added on top of `toolsets`                                                                      | none                           |
| `exclude_tools` | Tool names, removed last                                                                                    | none                           |
| `readonly`      | `true` or `false`                                                                                           | `false`                        |
| `mode`          | `tools` (one tool per endpoint) or `exec` (`exec_read` / `exec_write`, which find and call tools on demand) | `tools`                        |

Irreversible or wide-reaching actions need confirmation, as in PostHog's server: `send_broadcast`, `commit_all_changes`, `promote_all_commits`, `rebase_branch`, and deleting users, objects and tenants (single and bulk). Each has a read-only `<name>_prepare` tool that looks up what will be affected and returns a summary and a one-time `confirmation_token` (bound to the tool and its exact arguments, valid for 15 minutes in that session); the tool itself only runs with that token. Clients can allow the prepare step freely and still ask before the action.

Each parameter also works as a header (`X-Knock-Toolsets`, `X-Knock-Tools`, `X-Knock-Exclude-Tools`, `X-Knock-Readonly`, `X-Knock-Mode`); the query string wins when both are set. Changing them means editing the URL and reconnecting.

```
https://mcp.knock.app/mcp                                          # core set
https://mcp.knock.app/mcp?toolsets=workflows,version_control&readonly=true
https://mcp.knock.app/mcp?toolsets=all&mode=exec                   # everything, through exec
```

Toolsets: Management API `workflows`, `goals`, `broadcasts`, `guides`, `content`, `version_control`, `channels`, `data_sources`, `preference_center`, `account`; public API `recipients`, `messages`, `workflow_runs`, `guide_engagement`, `providers`, `bulk_operations`; hand-written `docs` and `agent`. Every generated tool is listed in [docs/tools-mapi.md](docs/tools-mapi.md) and [docs/tools-api.md](docs/tools-api.md).

Public API tools take an optional `environment` argument. The server exchanges your session for that environment's secret key and never shows the key to the model.

Connections authorized before v2 keep the tools they chose on the old consent screen until their URL sets a parameter; code-mode selections map to exec mode.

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

| Variable                | Description                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| `KNOCK_AUTH_URL`        | Your Knock AuthKit domain (e.g. `https://your-app.authkit.app`)                                                 |
| `KNOCK_DASHBOARD_URL`   | Knock dashboard URL (e.g. `https://dashboard.knock.app`)                                                        |
| `KNOCK_CONTROL_URL`     | Management API control plane (e.g. `https://control.knock.app`) — Management API tools and API key exchange     |
| `KNOCK_API_URL`         | Public API (e.g. `https://api.knock.app`) — public API tools                                                    |
| `COOKIE_ENCRYPTION_KEY` | Random 32-byte hex string — generate with `openssl rand -hex 32`                                                |
| `DEV_ORIGIN`            | Set to `http://localhost:8788` for local dev only                                                               |
| `POSTHOG_PROJECT_TOKEN` | PostHog project token (`phc_…`) for MCP analytics; leave unset to disable analytics                             |
| `POSTHOG_HOST`          | PostHog ingestion host; defaults to `https://us.i.posthog.com` (use `https://eu.i.posthog.com` for EU projects) |
| `SENTRY_DSN`            | Sentry DSN for error reporting; leave blank to disable                                                          |
| `INFRA_ENV`             | Tag attached to Sentry events (`development`, `staging`, `production`)                                          |

Production URLs are set in [`wrangler.jsonc`](wrangler.jsonc) under `vars`. Override them
for other deployment environments as needed.

**`SENTRY_DSN` should be a Wrangler secret** in any environment where errors are reported:

```bash
wrangler secret put SENTRY_DSN
```

**`POSTHOG_PROJECT_TOKEN` should be a Wrangler secret**. When configured, the server
records MCP initialization, listing, read, and tool-call events (including error state) and
attributes them to the authenticated Knock user or service-token account:

```bash
wrangler secret put POSTHOG_PROJECT_TOKEN
```

MCP analytics is disabled when the token is absent. Following the PostHog MCP Analytics
defaults, tool schemas also capture agent intent and model and support conversation
correlation. Detailed exception autocapture is disabled because Sentry is the source of truth
for errors. The SDK redacts sensitive-key values and binary content, but ordinary personal
data in tool parameters and responses is not automatically removed; use PostHog's
[`beforeSend` guidance](https://posthog.com/docs/mcp-analytics/privacy) if your deployment
requires stricter payload filtering.

The generated [`worker-configuration.d.ts`](worker-configuration.d.ts) (from `wrangler types`) types `Env` including secrets such as `KNOCK_OAUTH_CLIENT_SECRET` and `POSTHOG_PROJECT_TOKEN`, plus optional `.dev.vars` entries. See [`src/env.d.ts`](src/env.d.ts) for notes. You do not need a production `DEV_ORIGIN` unless you use the same origin-rewrite pattern as local dev.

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
npx wrangler secret put POSTHOG_PROJECT_TOKEN --env eu1       # the PostHog EU project's token
npx wrangler secret put SENTRY_DSN --env eu1
npm run deploy
```

Local dev (`DEV_ORIGIN` set) serves every region from one `wrangler dev`, whatever `KNOCK_SERVED_SITES` says.

### Development deployment

`npm run deploy:dev` deploys the `dev` environment in `wrangler.jsonc` to
`https://mcp.knock-dev.app/mcp`. It uses the development AuthKit environment and us1-dev and
eu1-dev Control. Set its token exchange secret, which must match `MCP_OAUTH_CLIENT_SECRET` on
us1-dev and eu1-dev Control:

```bash
wrangler secret put KNOCK_OAUTH_CLIENT_SECRET --env dev
```

## Architecture

```
MCP Client (e.g. Cursor, Claude Desktop)
    │
    ▼ OAuth 2.1 + PKCE
Cloudflare Worker (this repo)
    │  ├─ /mcp          — MCP endpoint (Durable Object)
    │  ├─ /authorize    — OAuth client approval
    │  └─ /callback     — Token exchange with Knock AuthKit
    │       one generated tool per endpoint (tools mode) or exec_read / exec_write (exec mode)
    │       search_documentation, learn, start_agent_session, get_agent_session
    │
    ▼
Knock Management API (control.knock.app) and other Knock APIs
```

The worker is deployed on Cloudflare Workers with Durable Objects for stateful MCP sessions. It acts as both the OAuth authorization server (to MCP clients) and an OAuth client (to Knock's AuthKit). Dynamic client registration means the worker registers itself with AuthKit at runtime — no static client IDs or pre-registered redirect URIs needed. Tools are generated from committed OpenAPI snapshots in [`openapi/`](openapi) by `npm run generate` (`npm run generate -- --refresh` fetches fresh specs first) into `src/generated/`. Hand-tuned changes (renames, descriptions, hints, toolsets, schema trims) live in [`src/overrides/`](src/overrides) and are applied by the generator, so each file in `src/generated/` is a tool exactly as clients see it; `npm run generate:check` regenerates and fails if the committed files differ. Write tools only ship once an override reviews their hints. The generator also bundles [`skills/`](skills): a `SKILL.md` can embed spec schemas with `<!-- schema: api PreferenceSetRequest -->` or write one file per union variant with `<!-- schema-files: mapi WorkflowStep -->` (narrowed with `| only ...`), so embedded shapes stay in sync with the API; `<!-- include: workflows/email.md -->` shares one file between topics.

## License

MIT — see [LICENSE](LICENSE).
