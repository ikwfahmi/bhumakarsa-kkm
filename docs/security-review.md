# Scoped backend and authorization review

Reviewed the agreed specification and contracts, migration/RPCs/RLS, server actions, Supabase clients, media route and uploader, auth activation, owner bootstrap, and dashboard/editor integration. This review records material findings only. No production credentials were available; focused PostgreSQL reproductions below used PGlite and the same auth/storage schema stubs as the existing database tests. The existing test suite was not rerun.

## P1 — Owner corrections strand member content in a draft the owner cannot publish

**Locations:** `supabase/migrations/202611270001_initial.sql:92`, `supabase/migrations/202611270001_initial.sql:117`, `src/components/dashboard/ContentEditor.tsx:49`.

**Trigger:** A member submits content. The owner opens it, makes a correction, and saves. Every save resets its status to `draft`, but `publish_content` rejects a draft whose original author differs from the current owner. The editor disables the owner's publish button for that state and only renders the submit button for non-owners.

**Impact:** The owner cannot complete normal edit-and-approve moderation through the application, despite the full-access requirement. The original member must resubmit the owner's correction; an inactive or unavailable member leaves no dashboard path to publication. The owner can technically invoke `submit_content` manually, but that operation is unavailable in the owner interface.

**Evidence:** Focused SQL reproduction: member saves version 1 and submits version 2; owner saves the correction as version 3; owner calls `publish_content(id, 3, 'public')` and receives `Anggota harus mengajukan draf terlebih dahulu.`

**Fix:** Permit an active owner to publish any valid draft or submitted item using the existing version check, and enable that operation in the owner editor. Keep member publication denied and retain the old publication snapshot until successful approval.

## P1 — Owner-added media blocks the original member's subsequent edits

**Locations:** `src/components/dashboard/ContentEditor.tsx:41`, `src/components/dashboard/ContentEditor.tsx:43`, `supabase/migrations/202611270001_initial.sql:75`, `supabase/migrations/202611270001_initial.sql:199`.

**Trigger:** The owner edits a member-owned item and uploads a cover, gallery photo, or PDF. Uploads correctly use the current owner's storage prefix, and the owner can save those paths into the member's item. When the original member later changes text or captions and saves the otherwise unchanged payload, `validate_payload` rejects the owner-prefixed path. Before publication, the member also cannot read that assigned draft asset because `can_read_media` only permits own-prefix files or publication references.

**Impact:** Ordinary owner assistance makes the member's own draft partly unreadable and unsavable until its owner-provided files are removed or replaced. Merely retaining a file deliberately attached by the owner fails the same ownership check as introducing an arbitrary foreign asset.

**Evidence:** After an owner stores their own uploaded WebP in a member's draft, `can_read_media(owner_path)` as the member returns `false`, and a member save preserving that path fails with `Media harus milik sendiri.`

**Fix:** Distinguish introducing a new asset from retaining an asset already assigned to the same item by the owner. Under the item lock, allow the author to preserve existing authorized references while requiring newly introduced paths to be their own. Permit an active author to read assets referenced by their own draft. Do not allow members to introduce arbitrary paths from other users, and preserve storage immutability.
