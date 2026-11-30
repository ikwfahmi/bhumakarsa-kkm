# Implementation contract

Shared TypeScript shapes are in src/lib/types.ts; do not change them without coordinating.

## Backend exports
`src/lib/data.ts`: async getPublicContent(kind?: ContentKind): Publication[]; getPublicBudgets(): Budget[]; getSiteSettings(): SiteSettings; getCurrentMember(): Member|null; getDashboardData(): DashboardData|null. Returns empty/defaults ONLY if Supabase env missing. Otherwise fail honestly. Public getters explicitly restrict visibility public using anon client. getDashboardData checks current auth and active profile.

`src/lib/supabase/browser.ts`: createBrowserSupabase() (throw if env missing).
`src/lib/supabase/env.ts`: isSupabaseConfigured(): boolean. Reads NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Server secret SUPABASE_SECRET_KEY. NEXT_PUBLIC_SITE_URL canonical origin (localhost default for development).

`src/app/actions.ts`: server actions all return Promise<ActionResult>, accepting FormData unless noted:
- signInAction(email,password); signOutAction() no args (redirect /masuk).
- saveContentAction(id optional,kind,payload JSON,version optional), result.id for created record.
- submitContentAction(id,version); publishContentAction(id,version,visibility); archiveContentAction(id,version); unpublishContentAction(id).
- saveBudgetAction(id optional,title,program_id optional,amount whole rupiah,note,visibility); deleteBudgetAction(id).
- saveSettingsAction(payload JSON SiteSettings).
- generateMemberLinkAction(type invite|recovery,email,display_name for invite), result.url.
- updateMemberAction(id,display_name,active true|false); cannot change own active status, no role promotion UI.
- verifyActivationAction(token_hash,type invite|recovery) returns result, success UI routes /atur-password.
- updatePasswordAction(password,confirmation), success UI routes /dashboard.

`src/app/media/[...path]/route.ts`: GET authenticated/anonymous storage download through RLS; private no-store, no service-role. New objects only, never replace published files.
`/auth/activate`: dashboard agent implements confirmation UI. GET must NOT consume token; actual verify uses FormData server action. Auth admin generateLink composes URL here using hashed_token and type; do not emit Supabase email sends. `/atur-password`: password form.

Dashboard owns: src/app/(auth)/**, src/app/dashboard/**, src/components/dashboard/**, src/lib/upload.ts. Exposes reusable dashboard CSS via className conventions in own stylesheet; can create src/components/dashboard/dashboard.css imported from dashboard layout. Main owns root layout, globals.css, public pages/components, package/config/docs. Backend owns src/lib/supabase/**, data.ts, validation.ts, actions.ts, src/proxy.ts, media route, supabase/**, scripts/**, tests/*.test.ts. No edits to other domains without coordination.

Backend schema contract: profiles(id,display_name,role,active); content_items(id,kind,author_id,payload,status,version,created_at,updated_at); publications(id,kind,author_id,payload,visibility,published_at); budgets(id,title,program_id,amount,note,visibility); site_settings(id,payload). Supabase private bucket `media`; immutable object path `${member.id}/${crypto.randomUUID()}.webp` (or .pdf), photo <= 2MB after browser canvas compression, PDF <= 10MB. Upload browser directly with user token. RLS denies inactive/unregistered users. Album photos in payload.photos, profile avatar and cover in coverPath, PDF in filePath. Payload paths may only reference own assets for members. Public assets only via published payload references; private documents never anonymously accessible.
