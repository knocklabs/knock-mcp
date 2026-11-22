# In-app guide steps

An in-app guide step shows a guide (a banner, modal or card in your app) to the recipients who reach it. It's a channel step with `"channel_type": "in_app_guide"` and a `guide_key`:

```json
{ "type": "channel", "ref": "show-upgrade-guide", "channel_type": "in_app_guide", "guide_key": "upgrade-banner" }
```

- It takes no `channel_key`, `channel_group_key`, `template`, `channel_overrides` or `send_windows`. Conditions work as on other steps.
- The guide must exist and be committed first; a step that names an uncommitted or archived guide fails validation as if the key didn't exist. So: create or update the guide (learn topic `guides`), ask the user before committing it, commit it, then add this step.
- Recipients who reach the step are added to the audience behind the guide's targeting, so the guide shows to them in your app.
- `run_test_workflow` and `run_test_broadcast` can't run a guide step on its own with `step_id`.
