---
name: version-control
description: Environments, branches, commits and promotion. Which resources are versioned and which save live, how to commit and promote safely, working on a branch and merging it, discarding changes, and environment variables and defaults.
---

# Version control

## Environments

An account has environments in order, such as development, staging and production (`list_environments`). Changes are made in one environment, usually development, and promoted along the chain. Some accounts allow writes in every environment. Tools take an `environment` argument (a slug); without it they use the account's default. API keys belong to one environment too.

## Versioned resources

Workflows, guides, partials, email layouts, message types, translations, reusable requests and audiences are versioned:

1. Saving (`upsert_*`) creates uncommitted changes. Nothing live changes yet.
2. Committing publishes them in that environment.
3. Promoting copies commits to the next environment.

To commit:

- `commit: true` (with `commit_message`) on the `upsert_*` call commits that one resource as it saves.
- `commit_all_changes` commits uncommitted changes in an environment. Scope it with `resource_type` (one or several) and `resource_id`; **without them it commits every change in the environment**, including other people's.

Always ask before committing or promoting, say exactly what will be published, and confirm it afterwards with `list_commits`. `commit_all_changes`, `promote_all_commits` and `rebase_branch` enforce this: each needs a `confirmation_token` from its `_prepare` tool (`commit_all_changes_prepare` and so on), which describes the change (for a promotion, the commits that will move) for you to show the user first. `commit: true` on a single `upsert_*` doesn't need one, but still ask. To throw away uncommitted changes, `discard_workflow_changes` and `discard_partial_changes` return a resource to its last commit.

### Order matters

Commit what a resource depends on first:

- a guide before a workflow or broadcast step that shows it;
- a reusable request before a workflow that uses it;
- partials and email layouts before templates that use them;
- an audience before a workflow or broadcast relies on its members, because an audience only gets members once committed.

Message types are one account-wide catalog stored in development: committing one makes it live in every environment, production included. Call that publishing, and only do it when the user asks.

## Promoting

- `promote_all_commits` with `to_environment` promotes everything not yet in that environment from the one before it. Scope it with `resource_type` and `resource_id`.
- `promote_one_commit` promotes a single commit (by ID) to the next environment.
- `list_commits` with `promoted: false` shows what's waiting to be promoted from an environment.

Promoting to production changes what users get, so confirm it with the user first.

## Branches

A branch is a copy of development to work on in isolation (`list_branches`, `get_branch`).

1. `create_branch` with a slug creates it from development.
2. Pass `branch` (with no `environment`, or `environment: "development"`) to read and write on the branch, and commit there as usual.
3. `rebase_branch` brings in what's changed in development since, keeping the branch's commits.
4. To merge, promote the branch's commits into development: `promote_all_commits` with `to_environment: "development"` and the `branch`.
5. `delete_branch` when you're done.

Goals, sources, warehouse syncs and the preference center can't be changed on a branch.

## Resources that save live

These aren't committed or promoted; a save takes effect in its environment straight away:

- **Broadcasts**: a save is a draft until it's sent (learn topic `broadcasts`).
- **Goals**: published on save.
- **Sources**: saved immediately, per environment. Workflow trigger mappings are the exception: they only change once the workflow is committed (learn topic `workflows`, file `references/triggers.md`).
- **Warehouse syncs**: saved as drafts per environment; `commit: true` publishes, with no promotion.
- **Preference center**, **environment defaults** (`upsert_environment_defaults`, which applies at once, production included), **channel groups**, **schemas**, **tags** and **preference categories**.
- `activate_workflow` and `activate_guide` switch a workflow or guide on or off in one environment immediately.
- Archiving a workflow, guide or audience applies across all environments.

## Environment variables

Variables are what templates read as `{{ vars.* }}` (`list_variables`, `get_variable`). `upsert_variable` sets a default `value` and per-environment `environment_values`; changes apply immediately. A variable's `type` is `public` or `secret` and can't change after creation, and secret values are never returned. Put API tokens and other secrets in secret variables, not in templates.

## Writing outside development

`force: true` on an upsert bypasses the development-only and origin-environment checks. Don't use it unless the user asks; it writes straight into that environment.
