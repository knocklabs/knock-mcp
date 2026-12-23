---
name: recipients
description: How to refer to users, objects and tenants in API calls (IDs, object references and inline identification), and the full schemas for identifying each one.
---

# Recipients, objects and tenants

Many public API tools take recipients (`trigger_workflow`, the schedule tools, subscriptions, audiences) or a tenant. They accept:

- a user, by user ID string;
- an object, by reference: `{"id": "...", "collection": "..."}`;
- a tenant, by tenant ID string.

They also accept objects that identify the recipient or tenant inline, but their schemas there list only the identifying fields. To create or update a recipient's details, call the tool for it first, then pass its ID:

- users: `identify_user` (or `bulk_identify_users`). Identifying an existing user merges the properties you send with what's stored.
- objects: `set_object` (or `bulk_set_objects`).
- tenants: `set_tenant` (or `bulk_set_tenants`). It merges incoming properties with existing ones.

Those tools show every field in their own schemas.

Deleting a user, object or tenant (`delete_user`, `bulk_delete_users` and the object and tenant equivalents) is permanent, so it needs confirmation: call the matching `_prepare` tool, which checks the record exists and describes what will go, show the user, and only then call the delete with its `confirmation_token`. The schemas below are the full inline shapes, for when you do need to identify inline.

## Inline user

<!-- schema: api InlineIdentifyUserRequest | stub InlineChannelDataRequest=channel-data InlinePreferenceSetRequest=preferences -->

## Inline object

<!-- schema: api InlineIdentifyObjectRequest | stub InlineChannelDataRequest=channel-data InlinePreferenceSetRequest=preferences -->

## Inline tenant

<!-- schema: api TenantRequest | stub InlineChannelDataRequest=channel-data InlinePreferenceSetRequest=preferences PreferenceSetRequest=preferences -->
