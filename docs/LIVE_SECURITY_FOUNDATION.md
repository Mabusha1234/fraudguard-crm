# CLEARVANT LIVE security foundation

**Status:** design specification only — no Supabase schema, policy or production role has been changed by this document.

## 1. Findings from the current application

The current root application (`index.html`, v10.36) has Supabase Authentication and an optional LIVE workspace. The client code reads and upserts these operational tables:

- `fg_live_customers`
- `fg_live_transactions`
- `fg_live_investigations`
- `fg_live_evidence`
- `fg_live_audit_logs`
- `fg_live_monitoring_reviews`
- `fg_live_app_metadata`

The application loads broad table result sets and reconstructs its workspace from the returned `payload` values. It writes records through client-side upserts. The inspected repository does not contain a reviewed Supabase schema/migration or RLS policy set, and the app does not load a trusted organisation membership or role profile. This repository inspection cannot establish which policies may already exist in the hosted Supabase project; those must be inspected directly before any migration.

The Demo Manager / Investigator selector uses the browser key `clearvant_demo_role_v1`. It changes page visibility and blocks selected demo actions in JavaScript, but it is not authentication or server-side authorisation. Existing case assignment uses the case `assignedTo` field and structured handover history; it is not linked to a verified authenticated user ID.

**Conclusion:** do not use the current LIVE workspace for real customer, payment, investigation or evidence data until the controls below are implemented and tested in Supabase. A signed-in account alone does not prove that the user is authorised to view a particular institution's records.

## 2. Required authorisation model

Use an institution/tenant boundary as the primary access boundary. A user may belong to one or more institutions through a server-controlled membership record. Minimum logical entities:

- `fg_organisations`: institution/tenant identity and active status.
- `fg_user_profiles`: user identity linked to `auth.users`; profile status only.
- `fg_organisation_memberships`: `organisation_id`, `user_id`, role (`manager` or `investigator`), active status, and provisioning metadata. Enforce one active membership per user/organisation unless multi-role membership is an explicit requirement.
- `fg_team_memberships` (if team-level assignment is required): team, organisation and user links.

Add a non-null `organisation_id` to every tenant-owned operational record. For cases, store an immutable/verified `assigned_user_id` linked to the authenticated user; retain a separate display name only as presentation data. Do not treat free-text `assignedTo` as an identity or permission check. Existing legacy rows require a controlled organisation-mapping exercise before constraints become mandatory.

## 3. RLS policy requirements

Enable and force Row Level Security on every tenant-owned table. Policies must derive the caller from `auth.uid()` and active membership rows; never trust a role, organisation ID, user ID or permission sent by browser JavaScript.

- **Tenant isolation:** every SELECT, INSERT, UPDATE and DELETE is scoped to an active membership in the row's `organisation_id`. Cross-tenant access must fail even if a user guesses a record ID.
- **Investigator:** may read only permitted organisation records and cases assigned to their authenticated user; may update only fields/actions allowed by workflow policy. Related transactions, customer records and evidence must be authorised through the parent case or an explicit entitlement, not exposed by an unrestricted table-wide query.
- **Manager:** may read the organisation's team workload and cases; may assign/reassign cases only within the same organisation; may record supervisory decisions through authorised operations. A manager role must be provisioned by a trusted administrator, not selected by the user.
- **Audit:** audit events must be append-only for ordinary application users. Prevent client update/delete. Prefer a trusted database function or Edge Function to write actor ID, organisation ID, event type, target, timestamp and server-derived context.
- **Evidence storage:** private buckets only; storage object paths must include organisation and case identifiers, with storage policies checking the same membership and case access rules.
- **Metadata:** app-wide metadata must not become a back door around tenant scoping. Separate tenant metadata from deployment/global configuration.

Use narrow, table-specific policies and security-definer functions only where necessary. Any security-definer function must set a safe `search_path`, validate `auth.uid()` and tenant membership internally, and have tightly restricted execute grants.

## 4. Migration sequence (do not skip)

1. Inspect the actual Supabase project: tables, columns, constraints, indexes, grants, RLS enabled/forced status, existing policies, triggers, functions, auth settings and storage buckets. Export a database backup.
2. Reconcile current records to their lawful institution/tenant. Do not guess tenant ownership or bulk-assign existing records to the first signed-in user. Quarantine ambiguous rows.
3. Create organisation, profile and membership structures. Provision the first manager through a trusted administrator path; disable public self-assignment of roles.
4. Add tenant and authenticated assignment identifiers to operational records. Backfill and validate before making them mandatory.
5. Add and test RLS policies for every operation and every related table. Include evidence objects and audit writes.
6. Update the client to load only the current user's authorised organisation context and query permitted rows. Replace display-name assignment with authenticated user IDs and manager-authorised assignment operations.
7. Test with at least two separate organisations, one manager and two investigators per organisation, plus an unauthorised account. Verify denied access using direct API calls, not only the UI.
8. Enable LIVE sync only after independent review, backup/restore testing and successful acceptance tests. Keep DEMO local and independent.

## 5. Minimum security acceptance tests

| Test | Expected result |
|---|---|
| Investigator requests a case assigned to another investigator | Denied unless explicit team policy grants access |
| Investigator changes their own role to manager in browser storage or request payload | No privilege change |
| User from Organisation A requests Organisation B customer, transaction, case or evidence ID | Denied |
| Manager assigns a case to a user in another organisation | Denied |
| Unauthenticated user reads or writes operational tables | Denied |
| Client attempts to update/delete an audit event | Denied |
| Investigator accesses evidence through a guessed storage URL | Denied unless authorised for that case |
| Manager views team oversight | Only own organisation's authorised records |
| Empty or partially migrated tenant data | No silent cross-tenant fallback or accidental overwrite |
| Browser UI hides a page but direct Supabase API request is attempted | Database policy still enforces the same restriction |

Record policy tests, SQL migration version, reviewer, test account roles and results. Treat a UI-only test as insufficient.

## 6. Implementation boundary

This specification does not claim that the hosted database has been inspected or changed. The repository integration used for this development step can read and commit GitHub files; it has not authenticated to the Supabase project as a database administrator. No service-role key is present in or should be added to the browser application. Do not apply guessed SQL to a live project. The next implementation step is to obtain the actual Supabase schema and policy inventory, then prepare a reviewed, additive migration against that exact schema.
