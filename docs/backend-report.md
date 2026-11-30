# Backend implementation report

Implemented the agreed contracts without changing shared types.

## Files

- `supabase/migrations/202611270001_initial.sql`: profiles, private content drafts, publication snapshots, budgets, singleton settings, guarded moderation/budget/member/settings RPCs, RLS, private `media` bucket and immutable upload/read policies.
- `src/lib/supabase/{env,browser,server,admin}.ts`: public, cookie/session, browser and privileged server-only clients; environment checks and canonical activation origin.
- `src/proxy.ts`: Supabase session refresh with `getUser` and cookie propagation.
- `src/lib/data.ts`: anonymous explicitly-public getters, settings, validated current membership, dashboard queries; empty/default preview only when public Supabase env is absent.
- `src/lib/validation.ts`: exact payload/settings JSON, UUID/path checks, approved HTTPS video/contact targets, safe whole-rupiah numbers, password minimum 12.
- `src/app/actions.ts`: all contracted FormData actions. Session/active membership required, owner actions rechecked, database RPCs are the final write boundary. Auth links use `admin.generateLink`; no messages/emails are sent. Token consumption occurs only in `verifyActivationAction`.
- `src/app/media/[...path]/route.ts`: validated immutable path, cookie/anonymous user download through Storage RLS, private no-store headers, correct MIME/download disposition; no service-role storage access.
- `scripts/create-owner.mjs`: server-side one-time owner bootstrap, refuses an existing owner, emits a manual activation link. Requires `OWNER_EMAIL`, `OWNER_NAME`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`.
- `tests/database.test.ts`, `tests/validation.test.ts`: actual SQL permission/snapshot tests plus trust-boundary validation tests.

## Verification

Initial PGlite test run failed before the migration existed (`false !== true` for schema existence; absent relation failures), then all original four database tests passed after implementation. A later direct-RPC test exposed omitted payload fields; it failed with “Missing expected rejection”, then passed after requiring the exact 13-field payload. Validation tests likewise failed with “Validation boundary must exist” before implementation, then passed.

Fresh `npm test`: **12 passed, 0 failed** (5 database, 4 validation, 3 presentation tests owned by the main task). The SQL tests run PostgreSQL inside PGlite with auth/storage schema stubs, real anon/authenticated SQL roles, and JWT identities. They exercise draft privacy, member ownership, denied role escalation/direct publication writes, owner approval, version conflicts, retained publication snapshots during edits, disabled account denial, storage reference privacy, unpublication revocation, owner-only budgets/settings, integer bounds, self-deactivation prevention, unsafe URLs and exact JSON.

Scoped ESLint passed for all backend TypeScript, scripts and backend tests. `node --check scripts/create-owner.mjs` passed. Latest shared `npx tsc --noEmit` had only two errors in stale `.next/dev/types/validator.ts` (missing root `src/app/page.js` and `__InvalidParamMatchingKeys`); no backend source errors. Main task is building pages and refreshing generated types.

## Operational constraints

No Supabase credentials were available. The migration has executed successfully in PGlite, but live GoTrue invitation/recovery/session behavior, live Storage MIME/size handling and deployment remain untested. Auth/storage stubs test database authorization, not the hosted APIs. Configure the real project's Auth signup settings to disable public signup; unregistered users receive no application access even if an external Auth account exists. Invitation generation can create an Auth user before a profile insert fails; the action reports this partial state honestly for owner/operator reconciliation rather than pretending success. No cloud accounts/deployment, outbound messages or commits were made.

Images/PDFs upload to `${member.id}/${crypto.randomUUID()}.webp|pdf`; replacement/deletion policies are intentionally absent so existing published snapshots cannot be silently overwritten. Old unreferenced storage files require a separately reviewed owner archival/cleanup procedure.
