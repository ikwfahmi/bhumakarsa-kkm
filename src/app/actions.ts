'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { z } from 'zod';
import { createServerSupabase } from '@/lib/supabase/server';
import { createAdminSupabase } from '@/lib/supabase/admin';
import { siteOrigin } from '@/lib/supabase/env';
import { accountRequestSchema, amountSchema, contentPayloadSchema, emailSchema, field, idSchema, jsonField, kindSchema, optionalId, passwordSchema, settingsSchema, versionSchema, visibilitySchema } from '@/lib/validation';
import type { ActionResult, Member } from '@/lib/types';

function message(error: unknown): string {
  if (error instanceof z.ZodError) return error.issues.map(issue => `${issue.path.join('.') || 'Data'}: ${issue.message}`).join(' ');
  return error instanceof Error ? error.message : 'Operasi gagal. Silakan coba lagi.';
}
async function run(task: () => Promise<Partial<ActionResult> | void>): Promise<ActionResult> {
  try {
    const extra = await task();
    revalidatePath('/', 'layout');
    return {ok:true,message:'Perubahan berhasil disimpan.',...extra};
  } catch (error) { return {ok:false,message:message(error)}; }
}
async function activeClient(owner = false) {
  const client = await createServerSupabase();
  const {data:{user},error} = await client.auth.getUser();
  if (error || !user) throw new Error(error?.message || 'Silakan masuk terlebih dahulu.');
  const session = await client.rpc('member_session', {p_activity_for:null});
  if (session.error) throw new Error(session.error.message);
  const member = session.data?.member as Member | undefined;
  if (!member) throw new Error('Sesi telah berakhir. Silakan masuk kembali.');
  if (owner && member.role !== 'owner') throw new Error('Izin pemilik diperlukan.');
  return {client,member,user};
}
async function rpc(name: string, values: Record<string, unknown>, owner = false) {
  const {client} = await activeClient(owner);
  const {data,error} = await client.rpc(name,values);
  if (error) throw new Error(error.message);
  return data;
}
export async function signInAction(form: FormData): Promise<ActionResult> {
  return run(async () => {
    const email = emailSchema.parse(field(form,'email'));
    const password = z.string().min(1).max(128).parse(field(form,'password'));
    const client = await createServerSupabase();
    const {data,error} = await client.auth.signInWithPassword({email,password});
    if (error) throw new Error(error.message);
    const profile = await client.from('profiles').select('id').eq('id',data.user.id).eq('active',true).maybeSingle();
    if (profile.error || !profile.data) {
      await client.auth.signOut({scope:'local'});
      throw new Error(profile.error?.message || 'Akun anggota tidak aktif atau belum terdaftar. Hubungi pemilik.');
    }
    return {message:'Berhasil masuk.'};
  });
}
export async function submitAccountRequestAction(form: FormData): Promise<ActionResult> {
  return run(async () => {
    const input = accountRequestSchema.parse({ display_name: field(form, 'display_name'), email: field(form, 'email') });
    // Honeypot requests receive the same response as accepted submissions.
    if (field(form, 'website').trim()) return { message: 'Jika permintaan dapat diproses, pemilik akan meninjaunya dan membagikan tautan aktivasi secara pribadi.' };
    const secret = process.env.SUPABASE_SECRET_KEY;
    if (!secret) throw new Error('Pendaftaran akun belum siap. Hubungi pemilik kelompok.');
    const requestHeaders = await headers();
    const forwardedAddress = requestHeaders.get('x-forwarded-for')?.split(',').at(-1)?.trim() || '';
    const realAddress = requestHeaders.get('x-real-ip')?.trim() || '';
    const address = isIP(forwardedAddress) ? forwardedAddress : isIP(realAddress) ? realAddress : 'unknown';
    const fingerprint = createHmac('sha256', secret).update(address).digest('hex');
    const admin = createAdminSupabase();
    const { data, error } = await admin.rpc('submit_account_request', {
      p_display_name: input.display_name,
      p_email: input.email,
      p_fingerprint_hash: fingerprint,
    });
    if (error) throw new Error(error.message);
    if (data !== true) throw new Error('Terlalu banyak permintaan dari jaringan ini. Coba lagi dalam satu jam.');
    return { message: 'Permintaan akun terkirim. Pemilik akan meninjau dan membagikan tautan aktivasi secara pribadi jika disetujui.' };
  });
}
export async function signOutAction(): Promise<ActionResult> {
  try {
    const client = await createServerSupabase();
    const {error} = await client.auth.signOut({scope:'local'});
    if (error) return {ok:false,message:error.message};
  } catch (error) { return {ok:false,message:message(error)}; }
  revalidatePath('/','layout');
  redirect('/masuk');
}
export async function saveContentAction(form: FormData): Promise<ActionResult> {
  return run(async () => {
    const id = optionalId(form);
    const version = form.get('version');
    const result = await rpc('save_content',{
      p_id:id,p_kind:kindSchema.parse(field(form,'kind')),p_payload:contentPayloadSchema.parse(jsonField(form,'payload')),
      p_version:version === null || version === '' ? null : versionSchema.parse(version),
    });
    return {id: String(result),message:'Draf berhasil disimpan.'};
  });
}
export async function submitContentAction(form: FormData): Promise<ActionResult> {
  return run(async () => { await rpc('submit_content',{p_id:idSchema.parse(field(form,'id')),p_version:versionSchema.parse(field(form,'version'))}); return {message:'Draf diajukan kepada pemilik.'}; });
}
export async function publishContentAction(form: FormData): Promise<ActionResult> {
  return run(async () => { await rpc('publish_content',{p_id:idSchema.parse(field(form,'id')),p_version:versionSchema.parse(field(form,'version')),p_visibility:visibilitySchema.parse(field(form,'visibility'))},true); return {message:'Snapshot konten berhasil diterbitkan.'}; });
}
export async function archiveContentAction(form: FormData): Promise<ActionResult> {
  return run(async () => { await rpc('archive_content',{p_id:idSchema.parse(field(form,'id')),p_version:versionSchema.parse(field(form,'version'))},true); return {message:'Konten diarsipkan dan publikasinya ditarik.'}; });
}
export async function unpublishContentAction(form: FormData): Promise<ActionResult> {
  return run(async () => { await rpc('unpublish_content',{p_id:idSchema.parse(field(form,'id'))},true); return {message:'Publikasi ditarik.'}; });
}
export async function saveBudgetAction(form: FormData): Promise<ActionResult> {
  return run(async () => {
    const id = await rpc('save_budget',{p_id:optionalId(form),p_title:z.string().trim().min(1).max(160).parse(field(form,'title')),p_program_id:optionalId(form,'program_id'),p_amount:amountSchema.parse(field(form,'amount')),p_note:z.string().max(2000).parse(field(form,'note')),p_visibility:visibilitySchema.parse(field(form,'visibility'))},true);
    return {id:String(id)};
  });
}
export async function deleteBudgetAction(form: FormData): Promise<ActionResult> {
  return run(async () => { await rpc('delete_budget',{p_id:idSchema.parse(field(form,'id'))},true); return {message:'Alokasi anggaran dihapus.'}; });
}
export async function saveSettingsAction(form: FormData): Promise<ActionResult> {
  return run(async () => { await rpc('save_settings',{p_payload:settingsSchema.parse(jsonField(form,'payload'))},true); });
}
export async function updateMemberAction(form: FormData): Promise<ActionResult> {
  return run(async () => { await rpc('update_member',{p_id:idSchema.parse(field(form,'id')),p_display_name:z.string().trim().min(1).max(120).parse(field(form,'display_name')),p_active:z.enum(['true','false']).parse(field(form,'active'))==='true'},true); });
}
export async function generateMemberLinkAction(form: FormData): Promise<ActionResult> {
  return run(async () => {
    await activeClient(true);
    const type = z.enum(['invite','recovery']).parse(field(form,'type'));
    const email = emailSchema.parse(field(form,'email'));
    const displayName = type==='invite' ? z.string().trim().min(1).max(120).parse(field(form,'display_name')) : '';
    const origin = siteOrigin();
    const admin = createAdminSupabase();
    const {data,error} = await admin.auth.admin.generateLink({type,email,options:{redirectTo:`${origin}/auth/activate`}});
    if (error) throw new Error(error.message);
    if (!data.user || !data.properties?.hashed_token) throw new Error('Supabase tidak menghasilkan token aktivasi.');
    if (type==='invite') {
      const inserted = await admin.from('profiles').insert({id:data.user.id,display_name:displayName,role:'member',active:true});
      if (inserted.error) throw new Error(`Akun autentikasi tersedia tetapi profil belum dibuat: ${inserted.error.message}. Periksa akun melalui Supabase sebelum mencoba kembali.`);
    } else {
      const profile = await admin.from('profiles').select('id,active').eq('id',data.user.id).maybeSingle();
      if (profile.error) throw new Error(profile.error.message);
      if (!profile.data?.active) throw new Error('Pemulihan hanya untuk akun anggota aktif yang terdaftar.');
    }
    const url = new URL('/auth/activate',origin);
    url.searchParams.set('token_hash',data.properties.hashed_token);
    url.searchParams.set('type',type);
    return {url:url.toString(),message:'Tautan dibuat. Salin dan berikan secara pribadi; email tidak dikirim.'};
  });
}
export async function approveAccountRequestAction(form: FormData): Promise<ActionResult> {
  return run(async () => {
    const { client } = await activeClient(true);
    const id = idSchema.parse(field(form, 'id'));
    const { data: claimedRows, error: claimError } = await client.rpc('claim_account_request', { p_id: id });
    if (claimError) throw new Error(claimError.message);
    const request = Array.isArray(claimedRows) ? claimedRows[0] as { display_name: string; email: string; existing_user_id: string | null } | undefined : undefined;
    if (!request) throw new Error('Permintaan tidak ditemukan atau sedang diproses.');

    let canRelease = !request.existing_user_id;
    try {
      const origin = siteOrigin();
      const admin = createAdminSupabase();
      const linkType = request.existing_user_id ? 'recovery' : 'invite';
      const { data, error } = await admin.auth.admin.generateLink({ type: linkType, email: request.email, options: { redirectTo: `${origin}/auth/activate` } });
      if (error) throw new Error(error.message);
      if (!data.user || !data.properties?.hashed_token) throw new Error('Supabase tidak menghasilkan token aktivasi.');
      canRelease = false;
      const userId = request.existing_user_id || data.user.id;
      const { data: profile, error: profileError } = await admin.from('profiles').select('id,role,active').eq('id', userId).maybeSingle();
      if (profileError) throw new Error(profileError.message);
      if (profile && (profile.role !== 'member' || !profile.active)) throw new Error('Akun ini sudah terdaftar tetapi tidak aktif sebagai anggota. Periksa aksesnya dari dashboard.');
      if (!profile) {
        const inserted = await admin.from('profiles').insert({ id: userId, display_name: request.display_name, role: 'member', active: true });
        if (inserted.error) throw new Error(`Tautan sudah dibuat, tetapi profil anggota belum tersimpan. Permintaan dikunci sementara agar tidak membuat akun ganda: ${inserted.error.message}`);
      }
      const { error: completeError } = await client.rpc('complete_account_request', { p_id: id });
      if (completeError) throw new Error(`Profil anggota sudah dibuat, tetapi permintaan belum ditutup. Muat ulang daftar sebelum mencoba lagi: ${completeError.message}`);
      const url = new URL('/auth/activate', origin);
      url.searchParams.set('token_hash', data.properties.hashed_token);
      url.searchParams.set('type', linkType);
      return { url: url.toString(), message: `Permintaan disetujui dan tautan ${linkType === 'invite' ? 'aktivasi' : 'pemulihan'} dibuat. Salin dan kirim hanya ke email pendaftar.` };
    } catch (error) {
      if (canRelease) await client.rpc('release_account_request', { p_id: id });
      throw error;
    }
  });
}
export async function removeAccountRequestAction(form: FormData): Promise<ActionResult> {
  return run(async () => {
    await rpc('remove_account_request', { p_id: idSchema.parse(field(form, 'id')) }, true);
    return { message: 'Permintaan akun dihapus.' };
  });
}
export async function verifyActivationAction(form: FormData): Promise<ActionResult> {
  return run(async () => {
    const type = z.enum(['invite','recovery']).parse(field(form,'type'));
    const token_hash = z.string().regex(/^[A-Za-z0-9_-]{20,512}$/).parse(field(form,'token_hash'));
    const client = await createServerSupabase();
    const {error} = await client.auth.verifyOtp({type,token_hash});
    if (error) throw new Error(error.message);
    try { await activeClient(); } catch(error) { await client.auth.signOut({scope:'local'}); throw error; }
    return {message:'Tautan terverifikasi. Silakan buat password.'};
  });
}
export async function updatePasswordAction(form: FormData): Promise<ActionResult> {
  return run(async () => {
    const password = passwordSchema.parse(field(form,'password'));
    if (password !== field(form,'confirmation')) throw new Error('Konfirmasi password tidak sama.');
    const {client} = await activeClient();
    const {error} = await client.auth.updateUser({password});
    if (error) throw new Error(error.message);
    return {message:'Password berhasil diperbarui.'};
  });
}
