#!/usr/bin/env bash
# Idempotent bootstrap for the Knock MCP Cloudflare Worker.
# Safe to run repeatedly; installs deps and generates Wrangler runtime types.
# Also seeds a local .dev.vars for `wrangler dev`.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "==> Installing root dependencies"
npm install

echo "==> Generating Wrangler runtime types (worker-configuration.d.ts)"
npm run cf-typegen

# `wrangler dev` reads local, non-production values from .dev.vars (gitignored).
# Seed it once from the example. Never overwrite an existing file.
if [ ! -f .dev.vars ]; then
  echo "==> Seeding .dev.vars for local development"
  cp .dev.vars.example .dev.vars
  sed -i "s|^INFRA_ENV=.*|INFRA_ENV=development|" .dev.vars
else
  echo "==> .dev.vars already present; leaving it untouched"
fi

echo "==> Install complete"
