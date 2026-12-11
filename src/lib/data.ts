import 'server-only';
import { DEFAULT_SETTINGS, type AccountRequest, type Budget, type ContentItem, type ContentKind, type DashboardData, type Member, type Publication, type SiteSettings } from './types';
import { isSupabaseConfigured } from './supabase/env';
import { createPublicSupabase, createServerSupabase } from './supabase/server';
function fail(error: { message: string } | null) { if (error) throw new Error(`Supabase: ${error.message}`); }
export async function getPublicContent(kind?: ContentKind): Promise<Publication[]> {
  if (!isSupabaseConfigured()) return [];
  let query = createPublicSupabase().from('publications').select('*').eq('visibility','public').order('published_at',{ascending:false});
  if (kind) query = query.eq('kind',kind);
  const {data,error} = await query; fail(error); return data as Publication[];
}
export async function getPublicBudgets(): Promise<Budget[]> {
  if (!isSupabaseConfigured()) return [];
  const {data,error} = await createPublicSupabase().from('budgets').select('*').eq('visibility','public').order('title');
  fail(error); return data as Budget[];
}
export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) return {...DEFAULT_SETTINGS};
  const {data,error} = await createPublicSupabase().from('site_settings').select('payload').eq('id',true).single();
  fail(error); if (!data) throw new Error('Pengaturan situs tidak ditemukan.'); return { ...data.payload, tiktok: data.payload.tiktok ?? '' } as SiteSettings;
}
export async function getCurrentMember(): Promise<Member | null> {
  if (!isSupabaseConfigured()) return null;
  const client = await createServerSupabase();
  const {data:{user},error:authError} = await client.auth.getUser();
  if (authError && authError.name !== 'AuthSessionMissingError') throw new Error(`Supabase Auth: ${authError.message}`);
  if (!user) return null;
  const {data,error} = await client.from('profiles').select('id,display_name,role,active').eq('id',user.id).eq('active',true).maybeSingle();
  fail(error); return data as Member | null;
}
export async function getDashboardData(): Promise<DashboardData | null> {
  const member = await getCurrentMember();
  if (!member) return null;
  const client = await createServerSupabase();
  const [contents,publications,budgets,members,accountRequests,settings] = await Promise.all([
    client.from('content_items').select('*').order('updated_at',{ascending:false}),
    client.from('publications').select('*').order('published_at',{ascending:false}),
    client.from('budgets').select('*').order('title'),
    client.from('profiles').select('id,display_name,role,active').order('display_name'),
    member.role === 'owner' ? client.from('account_requests').select('id,display_name,email,status,created_at').order('created_at') : Promise.resolve({ data: [], error: null }),
    client.from('site_settings').select('payload').eq('id',true).single(),
  ]);
  for(const result of [contents,publications,budgets,members,accountRequests,settings]) fail(result.error);
  if (!settings.data) throw new Error('Pengaturan situs tidak ditemukan.');
  return {member,contents:contents.data as ContentItem[],publications:publications.data as Publication[],budgets:budgets.data as Budget[],members:members.data as Member[],accountRequests:accountRequests.data as AccountRequest[],settings:{ ...settings.data.payload, tiktok: settings.data.payload.tiktok ?? '' } as SiteSettings};
}
