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

On first connection, your browser will open so you can sign in to Knock and approve the client.

## Tools

The server exposes one tool per [Management API](https://docs.knock.app/mapi-reference) and [public API](https://docs.knock.app/api-reference) operation, generated from the OpenAPI specs, plus the Knock agent (`start_knock_agent`, `get_knock_agent`, `stop_knock_agent`) and `search_documentation`. Every tool carries `readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint`, so clients can ask before calling one that changes data. [docs/tools-mapi.md](docs/tools-mapi.md) and [docs/tools-api.md](docs/tools-api.md) list them all.

Every tool is listed by default. Clients that call tools from code (code mode) search the list rather than load it into context, and for clients that do load it, large inputs are summarized: a field such as a workflow's `steps` or a template is listed as a typed placeholder whose description says to call `get_tool_schema`. That tool returns the full schema of a tool, a field or a definition, a piece at a time, and `tools/call` still validates arguments against the full schema. Inline channel data and preferences on recipients, tenants and objects are left out of every schema: agents set those with the channel data and preference set tools. Every tool together costs about 91K tokens. The MCP URL can narrow what a connection sees:

```
https://mcp.knock.app/mcp                                          # every tool
https://mcp.knock.app/mcp?toolsets=workflows,commits&readonly=true
https://mcp.knock.app/mcp?mode=exec                                # every tool, through exec
```

| Parameter       | Values                                                                                                              | Default |
| --------------- | ------------------------------------------------------------------------------------------------------------------- | ------- |
| `toolsets`      | Toolset keys, comma-separated, or `all`                                                                             | `all`   |
| `tools`         | Tool names, added on top of `toolsets`                                                                              | None    |
| `exclude_tools` | Tool names, removed last                                                                                            | None    |
| `readonly`      | `true` or `false`: only tools that change nothing                                                                   | `false` |
| `mode`          | `tools` lists each tool; `exec` lists `exec_read` and `exec_write`, which search, describe and call tools on demand | `tools` |

Each parameter also works as a header (`X-Knock-Toolsets`, `X-Knock-Tools`, `X-Knock-Exclude-Tools`, `X-Knock-Readonly`, `X-Knock-Mode`); the query string wins when both are set. Unknown toolsets and tool names are ignored and listed in the server instructions. Changing them means editing the connector URL and reconnecting.

Toolsets: Management API `workflows`, `goals`, `reusable_requests`, `broadcasts`, `audiences`, `guides`, `templates`, `commits`, `channels`, `data_sources`, `preference_settings`, `account`; public API `users`, `objects`, `tenants`, `messages`, `workflow_runs`, `schedules`, `preferences`, `channel_data`, `user_guides`, `bulk_operations` (and `audiences`); hand-written `agent` and `docs`. `get_tool_schema` is listed in tools mode whatever the toolsets.

The URL narrows what an agent sees; it never widens what the user can do. Knock still enforces the user's role on every call, and a client the user granted read-only access on the consent screen stays read-only whatever its URL says.

URLs from before v2 that use `groups=` (and `mapi=`) keep working: they map to the closest toolsets, and code mode maps to exec mode.

Public API tools take an optional `environment` argument. The server exchanges the session's credential for that environment's secret key and keeps it briefly; the key never reaches the model.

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

Service-token sessions skip the consent screen and choose tools from the URL like any other connection: every tool unless the URL says otherwise. Least privilege comes from the token's Management API scopes.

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
| `KNOCK_CONTROL_URL`     | Management API control plane (e.g. `https://control.knock.app`), for Management API tools and token exchange    |
| `KNOCK_API_URL`         | Public API (e.g. `https://api.knock.app`), for public API tools                                                 |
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
    │  OAuth 2.1 + PKCE with Knock AuthKit (signin.knock.app)
    ▼  AuthKit access token as a bearer
Cloudflare Worker (this repo) — resource server
    │  ├─ /mcp                                      — MCP endpoint (stateless)
    │  ├─ /.well-known/oauth-protected-resource     — points clients at AuthKit
    │       one tool per Management API and public API operation
    │       Knock agent, documentation search
    │
    ▼
Knock Management API (control.knock.app) and public API (api.knock.app)
```

The worker is deployed on Cloudflare Workers and serves MCP 2026-07-28 and the 2025-era protocols from one stateless endpoint: each request builds its own server, and nothing is kept between requests. The `KnockMCP` Durable Object that used to hold sessions is empty, and stays only so a rollback works. It is an OAuth resource server only: MCP clients register, sign in and consent with AuthKit directly, and the worker swaps each AuthKit token for a short-lived Control token (RFC 8693 token exchange). Management API tools send that Control token; public API tools exchange it for an environment's secret key first.

### Generated tools

Tools are generated from the OpenAPI specs, fetched on demand and never committed. The generator turns each operation into a spec-derived tool, applies `src/overrides/`, summarizes large schemas, and writes the tools the worker serves to `src/generated/tools/` (one file per tool, with shared definitions in `src/generated/defs/`) plus `docs/tools-*.md`. Only that output is committed, so every change to what clients see, from a spec or an override, shows up as a diff to it.

```bash
npm run generate          # fetch the specs and build the tools; run after editing src/overrides too
npm run generate:check    # fail if the committed tools or docs are out of date (needs network)
```

Every run re-reads the specs, so an override change can pick up upstream spec changes too. `src/generated/specs.lock.json` records each spec's source and hash, and a run says which specs changed since the last one.

The specs come from `control.knock.app/v1/openapi` and `api.knock.app/v1/openapi`. Set `KNOCK_MAPI_OPENAPI_URL` or `KNOCK_API_OPENAPI_URL` to generate from another copy, as a URL or a local path, in JSON or YAML (for example the specs in the docs repo, `https://raw.githubusercontent.com/knocklabs/docs/main/data/specs/mapi/openapi.yml`).

| Path                                                  | What it holds                                                                                                                                                         |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/generate-tools.ts`, `scripts/generator/`     | The generator: names, slimmed JSON Schema, argument maps, rule-derived hints (`build.ts`), and the merge with overrides (`merge.ts`)                                  |
| `src/overrides/`                                      | Per-tool names, descriptions, hints, toolsets and exclusions, and the tag-to-toolset map                                                                              |
| `src/generated/tools/`                                | One built tool per listed operation: exactly what `tools/list` serves (`inputSchema`), the full schema when it was summarized, and where calls go. Don't edit by hand |
| `src/generated/defs/`                                 | Schema definitions shared by the summarized tools' full schemas, written once per API rather than copied into every tool. Don't edit by hand                          |
| `src/catalog.ts`, `src/registry.ts`                   | Load the built tools next to the hand-written ones, and serve `tools/list` and `tools/call`                                                                           |
| `src/schema-compact.ts`, `src/tools/schema-lookup.ts` | Summarize large fields at build time, and serve them in full through `get_tool_schema`                                                                                |
| `src/http/`                                           | The executor, public API key exchange and response truncation                                                                                                         |

A write tool is built only once its entry in `src/overrides/` sets `annotations`: that entry is the review of its hints, so a new write endpoint can't ship with hints nobody checked. A schema over 9,000 characters has each field over 800 characters summarized; smaller schemas are listed whole, since an extra round trip costs more than they do. A tool whose listed schema still reaches 16,384 characters, the size Claude web and desktop silently drop, would be served through exec mode only; none does today, and a test keeps every listed schema under 9,000.

## License

MIT — see [LICENSE](LICENSE).
