# BHUMAKARSA Implementation Plan

**Goal:** Deliver the agreed KKM publication site and owner/member editorial workflow, deployable to Vercel with Supabase.
**Architecture:** Public snapshots are separate from private drafts. Database RPCs and RLS own authorization, moderation, immutable publication snapshots, optimistic concurrency, and file access. Independent public UI and dashboard consume the typed contract in `src/lib/types.ts`.
**Tech Stack:** Next.js App Router, TypeScript, Tailwind, Supabase, Node tests/PGlite, Playwright.
**Spec:** `docs/spec.md`

## Global Constraints
- BHUMAKARSA — KKM 10 UIN MALANG; no invented activity/location/member data.
- Owner has full access; members only their drafts; public never sees private drafts or internal assets.
- Published content remains unchanged until the owner explicitly publishes a revision.
- Credentials remain server-only; unconfigured app is reviewable without a fake backend.
- Existing logo and PDF remain intact. No external deployment or messages without available authorized access.

## Review Focus
- Database/RPC attempts to publish as a member, impersonate another author, or promote self must fail.
- Anonymous readers cannot read draft revisions/internal budget/documents/files.
- Concurrent editor versions cannot overwrite newer content.
- Expired activation tokens and backend errors are shown honestly; token verification requires a user click.
- Small screens, keyboard navigation, empty calendar and missing contacts remain usable.

### Task 1: Backend and authorization
- [ ] Write failing database/domain tests for ownership, revisions, visibility, money and concurrency.
- [ ] Implement `supabase/migrations`, `src/lib/{data,validation}.ts`, Supabase clients, server actions, auth confirmation and media serving, owner bootstrap.
- [ ] Prove using PGlite with real SQL policies and RPCs; include storage-policy representative assertions.
Interfaces: shared types; `getPublicContent(kind?)`, `getPublicBudgets()`, `getSiteSettings()`, `getCurrentMember()`, `getDashboardData()`; FormData server actions documented in `docs/contracts.md`.

### Task 2: Public site
- [ ] Write failing browser acceptance for actual homepage and narrow navigation.
- [ ] Implement global styles/layout, public shell, pages and detail routes, filters and calendar.
- [ ] Verify desktop/mobile, keyboard, empty states and accessible links with Playwright.

### Task 3: Dashboard and authentication UI
- [ ] Implement login/activation/password pages and authenticated owner/member dashboard against shared contract.
- [ ] Provide editor, moderation, upload compression, budgets, settings and account management; errors and busy states.
- [ ] Verify owner-only navigation and unconfigured/unauthenticated behavior.

### Task 4: Integrate and verify
- [ ] Run lint, typecheck, all domain/database tests, production build and browser checks.
- [ ] Independently review trust boundaries and functional completeness; fix material findings.
- [ ] Document Supabase SQL/bootstrap, Vercel env/redirects, daily management and archive backups.

Execution: user explicitly approved implementation after interview; proceed without another plan approval. Independent file ownership allows backend and dashboard work alongside public UI. No repository exists, so no worktree or commit is necessary.
