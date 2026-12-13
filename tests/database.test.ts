import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const owner = '00000000-0000-4000-8000-000000000001';
const member = '00000000-0000-4000-8000-000000000002';
const other = '00000000-0000-4000-8000-000000000003';
const draft = '00000000-0000-4000-8000-000000000004';
const payload = { title: 'Judul', summary: '', body: '', date: '', time: '', location: '', coverPath: '', filePath: '', videoUrl: '', position: '', department: '', programId: '', photos: [] };
async function database(includeUpdates = true) {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create schema storage;
    create table auth.users(id uuid primary key,email text default null); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
    create table auth.sessions(id uuid primary key, user_id uuid, created_at timestamptz default now());
    create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('session_id',nullif(current_setting('request.jwt.claim.session_id', true),'')) $$;
    create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects(id uuid default gen_random_uuid(), bucket_id text, name text, owner_id text, metadata jsonb);
    alter table storage.objects enable row level security;
    grant usage on schema auth, storage to anon, authenticated; grant select, insert, update, delete on storage.objects to anon, authenticated;`);
  const migrations = (await readdir('supabase/migrations')).filter(file => file.endsWith('.sql')).sort();
  for (const file of includeUpdates ? migrations : migrations.slice(0, 1)) {
    await db.exec(await readFile(`supabase/migrations/${file}`, 'utf8'));
  }
  return db;
}
async function as(db: PGlite, id: string, sql: string, params: unknown[] = [], session = id) {
  await db.exec('reset role');
  if (id && session === id) await db.query('insert into auth.sessions(id,user_id) values($1,$1) on conflict do nothing', [id]);
  await db.query("select set_config('request.jwt.claim.sub',$1,false), set_config('request.jwt.claim.session_id',$2,false)", [id,session]);
  await db.exec(id ? 'set role authenticated' : 'set role anon');
  return db.query(sql, params);
}
async function asService(db: PGlite, sql: string, params: unknown[] = []) {
  await db.exec('reset role');
  await db.exec('set role service_role');
  return db.query(sql, params);
}
async function readSettings(db: PGlite) {
  return (await db.query<{ payload: Record<string, string> }>('select payload from public.site_settings')).rows[0].payload;
}
test('migration creates database authorization boundary', async () => {
  const db = await database();
  const result = await db.query<{present: boolean}>("select to_regclass('public.content_items') is not null as present");
  assert.equal(result.rows[0].present, true);
  await db.close();
});
test('inactivity expires one login and denies private reads, writes and uploads', async () => {
  const db = await database();
  try {
    await db.exec(`insert into auth.users values ('${owner}');
      insert into public.profiles(id,display_name,role) values ('${owner}','Owner','owner');
      insert into auth.sessions(id,user_id,created_at) values ('${other}','${owner}',now()-interval '29 minutes');`);
    const onIdleDevice = (sql: string, params: unknown[] = []) => as(db, owner, sql, params, other);
    const read = 'select public.member_session() as session';
    const touch = `select public.member_session('${other}') as session`;
    const initial = ((await onIdleDevice(read)).rows[0] as { session: { remainingMs: number } }).session;
    assert.ok(initial.remainingMs > 0 && initial.remainingMs <= 60_000);
    const staleTab = ((await onIdleDevice('select public.member_session($1) as session', [owner])).rows[0] as { session: { remainingMs: number } }).session;
    assert.ok(staleTab.remainingMs <= initial.remainingMs);
    const updated = ((await onIdleDevice(touch)).rows[0] as { session: { remainingMs: number } }).session;
    assert.equal(updated.remainingMs, 1_800_000);
    await as(db, owner, "select save_budget(null,'Privat',null,100,'','internal')");
    await as(db, owner, "select save_budget(null,'Publik',null,100,'','public')");
    await db.exec('reset role');
    await db.exec("update auth.sessions set created_at=now()-interval '1 hour' where id <> user_id; update private.session_activity set last_active_at=now()-interval '30 minutes'");
    assert.deepEqual((await onIdleDevice(touch)).rows, [{session:null}]);
    assert.deepEqual((await onIdleDevice('select is_active(), is_owner()')).rows, [{is_active:false, is_owner:false}]);
    assert.deepEqual((await onIdleDevice('select title from budgets')).rows, [{title:'Publik'}]);
    await assert.rejects(onIdleDevice("select save_budget(null,'Test',null,100,'','internal')"), /pemilik/i);
    await assert.rejects(onIdleDevice("insert into storage.objects(bucket_id,name) values('media',$1)", [`${owner}/${draft}.webp`]), /row-level security/i);
    await assert.rejects(onIdleDevice('select * from private.session_activity'), /permission denied/i);
    assert.equal((await as(db, owner, 'select title from budgets')).rows.length, 2);
    assert.deepEqual((await as(db, owner, touch, [], '')).rows, [{session:null}]);
    await assert.rejects(as(db, '', touch), /permission denied/i);
  } finally { await db.close(); }
});
test('account requests are rate limited, private, and owner approved before an invite can be issued', async () => {
  const db = await database();
  try {
    await db.exec(`insert into auth.users values ('${owner}'),('${member}'); insert into profiles(id,display_name,role) values ('${owner}','Owner','owner'),('${member}','Anggota','member');`);
    const requester = 'a'.repeat(64);
    await asService(db, 'select public.submit_account_request($1,$2,$3)', ['Aisyah Dinda', 'USER@example.com', requester]);
    await asService(db, 'select public.submit_account_request($1,$2,$3)', ['Nama yang diulang', 'user@example.com', requester]);
    const ownerRows = await as(db, owner, 'select id,display_name,email,status from public.account_requests');
    assert.equal(ownerRows.rows.length, 1);
    assert.deepEqual({ ...(ownerRows.rows[0] as Record<string, unknown>), id: undefined }, { id: undefined, display_name: 'Aisyah Dinda', email: 'user@example.com', status: 'pending' });
    const requestId = (ownerRows.rows[0] as { id: string }).id;
    assert.equal((await as(db, member, 'select * from public.account_requests')).rows.length, 0);
    await assert.rejects(as(db, '', 'select * from public.account_requests'), /permission denied/);
    await assert.rejects(as(db, '', 'select public.submit_account_request($1,$2,$3)', ['Pengunjung', 'other@example.com', requester]), /permission denied/);
    await assert.rejects(as(db, member, 'select * from public.claim_account_request($1)', [requestId]), /pemilik|izin/i);

    const claimed = await as(db, owner, 'select * from public.claim_account_request($1)', [requestId]);
    assert.equal((claimed.rows[0] as { email: string }).email, 'user@example.com');
    assert.equal((claimed.rows[0] as { existing_user_id: string | null }).existing_user_id, null);
    await assert.rejects(as(db, owner, 'select * from public.claim_account_request($1)', [requestId]), /diproses|tidak ditemukan/i);
    await as(db, owner, 'select public.release_account_request($1)', [requestId]);
    await as(db, owner, 'select * from public.claim_account_request($1)', [requestId]);
    await as(db, owner, 'select public.complete_account_request($1)', [requestId]);
    await asService(db, 'select public.submit_account_request($1,$2,$3)', ['Nama Baru', 'user@example.com', 'b'.repeat(64)]);
    assert.equal((await as(db, owner, 'select * from public.account_requests')).rows.length, 1);
    await db.exec('reset role');
    await db.query('update auth.users set email=$1 where id=$2', ['user@example.com', member]);
    await asService(db, 'select public.submit_account_request($1,$2,$3)', ['Nama yang sudah terdaftar', 'user@example.com', 'd'.repeat(64)]);
    assert.equal((await as(db, owner, 'select * from public.account_requests')).rows.length, 1);
    await assert.rejects(as(db, owner, 'select * from public.account_request_limits'), /permission denied/);

    await asService(db, 'select public.submit_account_request($1,$2,$3)', ['Akun Parsial', 'partial@example.com', 'e'.repeat(64)]);
    await db.exec('reset role');
    await db.query('insert into auth.users(id,email) values ($1,$2)', [other, 'partial@example.com']);
    const partialRows = await as(db, owner, "select id from public.account_requests where email='partial@example.com'");
    const partialId = (partialRows.rows[0] as { id: string }).id;
    const partialClaim = await as(db, owner, 'select * from public.claim_account_request($1)', [partialId]);
    assert.equal((partialClaim.rows[0] as { existing_user_id: string }).existing_user_id, other);
    await assert.rejects(as(db, owner, 'select public.remove_account_request($1)', [partialId]), /diproses/i);
    await db.exec('reset role');
    await db.query("update public.account_requests set processing_until=now()-interval '1 minute' where id=$1", [partialId]);
    await as(db, owner, 'select public.remove_account_request($1)', [partialId]);
    const remainingRequests = await as(db, owner, 'select email from public.account_requests');
    assert.deepEqual(remainingRequests.rows, [{ email: 'user@example.com' }]);

    await asService(db, 'select public.submit_account_request($1,$2,$3)', ['Nama Ditolak', 'rejected@example.com', 'c'.repeat(64)]);
    const rejected = await as(db, owner, "select id from public.account_requests where email='rejected@example.com'");
    await as(db, owner, 'select public.remove_account_request($1)', [(rejected.rows[0] as { id: string }).id]);
    assert.equal((await as(db, owner, "select * from public.account_requests where email='rejected@example.com'")).rows.length, 0);

    for (let n = 0; n < 3; n++) await asService(db, 'select public.submit_account_request($1,$2,$3)', [`Pengunjung ${n}`, `new-${n}@example.com`, requester]);
    const limited = await asService(db, 'select public.submit_account_request($1,$2,$3)', ['Pengunjung terakhir', 'last@example.com', requester]);
    assert.equal((limited.rows[0] as { submit_account_request: boolean }).submit_account_request, false);
  } finally { await db.close(); }
});
test('location and social migration fills blank values without changing owner data', async () => {
  const db = await database(false);
  try {
    const { rows: [{ payload: before }] } = await db.query<{ payload: Record<string, string> }>('select payload from public.site_settings');
    const sql = await readFile('supabase/migrations/202612060001_location_socials.sql', 'utf8');
    await db.exec(sql);
    assert.equal((await readSettings(db)).email, 'kkmbhumakarsa@gmail.com');
    const custom = { ...before, email: 'kelompok@example.com', period: 'Januari 2027', description: 'Deskripsi pemilik' };
    await db.query('update public.site_settings set payload=$1', [custom]);
    await db.exec(sql);
    const { rows: [{ payload: after }] } = await db.query<{ payload: Record<string, string> }>('select payload from public.site_settings');
    assert.deepEqual(after, { ...custom, village: 'Gubugklakah', district: 'Poncokusumo', regency: 'Kabupaten Malang', instagram: 'https://www.instagram.com/kkm_bhumakarsa/', tiktok: 'https://www.tiktok.com/@kkm.bhumakarsa' });
    await db.exec(sql);
    assert.deepEqual((await db.query<{ payload: Record<string, string> }>('select payload from public.site_settings')).rows[0].payload, after);

    for (const location of [{ village: 'Desa pilihan', district: '', regency: '' }, { village: 'Desa pilihan', district: 'Kecamatan pilihan', regency: 'Kabupaten pilihan' }]) {
      const populated = { ...custom, ...location, instagram: 'https://instagram.com/akun_pemilik', tiktok: 'https://tiktok.com/@akun.pemilik' };
      await db.query('update public.site_settings set payload=$1', [populated]);
      await db.exec(sql);
      assert.deepEqual((await db.query<{ payload: Record<string, string> }>('select payload from public.site_settings')).rows[0].payload, populated);
    }
  } finally { await db.close(); }
});

test('owner settings accept TikTok and preserve it when older clients save', async () => {
  const db = await database();
  try {
    await db.exec(`insert into auth.users values ('${owner}'),('${member}'); insert into profiles(id,display_name,role) values ('${owner}','Owner','owner'),('${member}','Anggota','member');`);
    const { rows: [{ payload: stored }] } = await db.query<{ payload: Record<string, string> }>('select payload from public.site_settings');
    const settings: Record<string, string> = { ...stored, tiktok: 'https://www.tiktok.com/@kkm.bhumakarsa' };
    await as(db, owner, 'select save_settings($1)', [settings]);
    assert.equal((await readSettings(db)).tiktok, settings.tiktok);
    await assert.rejects(as(db, member, 'select save_settings($1)', [settings]), /pemilik|izin/i);
    await assert.rejects(as(db, '', 'select save_settings($1)', [settings]), /permission denied/);
    for (const valid of ['https://tiktok.com/@akun_pemilik/', 'https://www.tiktok.com/@akun.pemilik_27', '']) {
      await as(db, owner, 'select save_settings($1)', [{ ...settings, tiktok: valid }]);
      assert.equal((await readSettings(db)).tiktok, valid);
    }
    await as(db, owner, 'select save_settings($1)', [settings]);
    const legacy = Object.fromEntries(Object.entries(settings).filter(([key]) => key !== 'tiktok'));
    await as(db, owner, 'select save_settings($1)', [{ ...legacy, description: 'Diperbarui klien lama' }]);
    const preserved = await readSettings(db);
    assert.equal(preserved.tiktok, settings.tiktok);
    assert.equal(preserved.description, 'Diperbarui klien lama');

    for (const invalid of ['http://tiktok.com/@akun', 'https://evil.test/@akun', 'https://www.tiktok.com/@akun/video/123', 'https://www.tiktok.com/@akun?redirect=evil', 'https://www.tiktok.com/', 'javascript:alert(1)', 12, null]) {
      await assert.rejects(as(db, owner, 'select save_settings($1)', [{ ...settings, tiktok: invalid }]), /pengaturan|tiktok/i);
    }
    const { name: omitted, ...missingName } = settings;
    assert.ok(omitted);
    const missingWithUnknown = { ...missingName, unknown: '' };
    for (const invalid of [missingName, missingWithUnknown, { ...settings, unknown: '' }, { ...legacy, tiktok: 42 }, null, []]) {
      await assert.rejects(as(db, owner, 'select save_settings($1)', [invalid]), /pengaturan/i);
    }
    const acl = await db.query<{ anonymous: boolean; member: boolean; definer: boolean; config: string[] }>(`select has_function_privilege('anon','public.save_settings(jsonb)','execute') as anonymous, has_function_privilege('authenticated','public.save_settings(jsonb)','execute') as member, prosecdef as definer, proconfig as config from pg_proc where oid='public.save_settings(jsonb)'::regprocedure`);
    assert.equal(acl.rows[0].anonymous, false);
    assert.equal(acl.rows[0].member, true);
    assert.equal(acl.rows[0].definer, true);
    assert.ok(acl.rows[0].config.includes('search_path=public, pg_temp'));
  } finally { await db.close(); }
});
test('draft editing, optimistic approval, publication snapshots and RLS', async () => {
  const db = await database();
  await db.exec(`insert into auth.users values ('${owner}'),('${member}'),('${other}');
    insert into public.profiles(id,display_name,role) values ('${owner}','Owner','owner'),('${member}','Anggota','member'),('${other}','Lain','member');`);
  await as(db, member, 'select save_content($1,$2,$3,$4)', [draft, 'article', payload, null]);
  await assert.rejects(as(db, other, 'select save_content($1,$2,$3,$4)', [draft,'article',payload,1]), /izin|milik/i);
  await assert.rejects(as(db, member, "update profiles set role='owner' where id=$1", [member]), /permission denied/);
  await assert.rejects(as(db, member, 'insert into publications(id,kind,author_id,payload,visibility) values ($1,$2,$3,$4,$5)', [draft,'article',member,payload,'public']), /permission denied/);
  await assert.rejects(as(db, member, 'select publish_content($1,1,\'public\')', [draft]), /pemilik|izin/i);
  await as(db, member, 'select submit_content($1,1)', [draft]);
  await assert.rejects(as(db, owner, "select publish_content($1,1,'public')", [draft]), /versi/i);
  await as(db, owner, "select publish_content($1,2,'public')", [draft]);
  await as(db, member, 'select save_content($1,$2,$3,$4)', [draft,'article',{...payload,title:'Draf baru'},3]);
  const publicRows = await as(db, '', 'select payload from publications');
  assert.equal((publicRows.rows[0] as {payload: typeof payload}).payload.title, 'Judul');
  assert.equal((await as(db, '', 'select * from content_items')).rows.length, 0);
  await as(db, owner, 'select update_member($1,$2,false)', [member,'Anggota']);
  assert.equal((await as(db, member, 'select * from content_items')).rows.length, 0);
  await assert.rejects(as(db, member, 'select save_content($1,$2,$3,$4)', [draft,'article',payload,4]), /aktif|izin/i);
  await db.close();
});
test('private media only exposes published references and member owns asset paths', async () => {
  const db = await database();
  await db.exec(`insert into auth.users values ('${owner}'),('${member}'); insert into profiles(id,display_name,role) values ('${owner}','Owner','owner'),('${member}','Anggota','member');`);
  const path = `${member}/10000000-0000-4000-8000-000000000001.webp`;
  const hidden = `${member}/10000000-0000-4000-8000-000000000002.webp`;
  await as(db, member, "insert into storage.objects(bucket_id,name,owner_id,metadata) values ('media',$1,$2,'{\"mimetype\":\"image/webp\",\"size\":100}')", [path,member]);
  await as(db, member, "insert into storage.objects(bucket_id,name,owner_id,metadata) values ('media',$1,$2,'{\"mimetype\":\"image/webp\",\"size\":100}')", [hidden,member]);
  await assert.rejects(as(db, member, 'select save_content($1,$2,$3,$4)',[draft,'article',{...payload,coverPath:`${owner}/10000000-0000-4000-8000-000000000001.webp`},null]), /milik|media/i);
  await assert.rejects(as(db, member, 'select save_content($1,$2,$3,$4)',[draft,'article',{...payload,videoUrl:'javascript:alert(1)'},null]), /video|tautan|payload/i);
  await as(db, member, 'select save_content($1,$2,$3,$4)', [draft,'article',{...payload,coverPath:path},null]);
  assert.equal((await as(db, '', 'select * from storage.objects')).rows.length, 0);
  await as(db, member, 'select submit_content($1,1)', [draft]);
  await as(db, owner, "select publish_content($1,2,'public')", [draft]);
  assert.equal((await as(db, '', 'select * from storage.objects')).rows.length, 1);
  await as(db, owner, 'select unpublish_content($1)', [draft]);
  assert.equal((await as(db, '', 'select * from storage.objects')).rows.length, 0);
  await db.close();
});
test('owner-only budgets, integer limits and self-deactivation protection', async () => {
  const db = await database();
  await db.exec(`insert into auth.users values ('${owner}'),('${member}'); insert into profiles(id,display_name,role) values ('${owner}','Owner','owner'),('${member}','Anggota','member');`);
  await assert.rejects(as(db, member, "select save_budget(null,'Biaya',null,100,'','public')"), /pemilik|izin/i);
  await assert.rejects(as(db, owner, "select save_budget(null,'Biaya',null,-1,'','public')"), /anggaran|amount|check/i);
  await assert.rejects(as(db, owner, 'select update_member($1,$2,false)', [owner,'Owner']), /sendiri/i);
  await as(db, owner, "select save_budget(null,'Biaya',null,100,'','internal')");
  assert.equal((await as(db, '', 'select * from budgets')).rows.length, 0);
  assert.equal((await as(db, member, 'select * from budgets')).rows.length, 1);
  await db.close();
});

test('direct RPC payload validation rejects omitted fields and unsafe nested data', async () => {
  const db = await database();
  await db.exec(`insert into auth.users values ('${owner}'),('${member}'); insert into profiles(id,display_name,role) values ('${owner}','Owner','owner'),('${member}','Anggota','member');`);
  for (const bad of [{title:'Only title',photos:[]},{...payload,photos:[{path:'../leak.webp',caption:''}]},{...payload,admin:true},{...payload,date:'2026-02-31'}]) {
    await assert.rejects(as(db, member,'select save_content(null,$1,$2,null)',['article',bad]));
  }
  await assert.rejects(as(db, '', 'select save_content(null,$1,$2,null)', ['article',payload]), /permission denied/);
  await assert.rejects(as(db, member,'select save_settings($1)',[{}]), /pemilik|izin/i);
  await db.close();
});

test('owner can publish a corrected member draft while preserving the previous public snapshot until approval', async () => {
  const db = await database();
  try {
    await db.exec(`insert into auth.users values ('${owner}'),('${member}'); insert into profiles(id,display_name,role) values ('${owner}','Owner','owner'),('${member}','Anggota','member');`);
    await as(db, member,'select save_content($1,$2,$3,null)',[draft,'article',payload]);
    await as(db, member,'select submit_content($1,1)',[draft]);
    await as(db, owner,"select publish_content($1,2,'public')",[draft]);
    await as(db, member,'select save_content($1,$2,$3,3)',[draft,'article',{...payload,title:'Usulan anggota'}]);
    await as(db, member,'select submit_content($1,4)',[draft]);
    await as(db, owner,'select save_content($1,$2,$3,5)',[draft,'article',{...payload,title:'Koreksi pemilik'}]);
    assert.equal(((await as(db,'','select payload from publications')).rows[0] as {payload: typeof payload}).payload.title,'Judul');
    await assert.rejects(as(db, member,"select publish_content($1,6,'public')",[draft]),/pemilik|izin/i);
    await assert.rejects(as(db, owner,"select publish_content($1,5,'public')",[draft]),/versi/i);
    await as(db, owner,"select publish_content($1,6,'public')",[draft]);
    assert.equal(((await as(db,'','select payload from publications')).rows[0] as {payload: typeof payload}).payload.title,'Koreksi pemilik');
  } finally { await db.close(); }
});

test('member can read and retain owner-assigned media only within the same item while active', async () => {
  const db = await database();
  try {
    await db.exec(`insert into auth.users values ('${owner}'),('${member}'),('${other}'); insert into profiles(id,display_name,role) values ('${owner}','Owner','owner'),('${member}','Anggota','member'),('${other}','Lain','member');`);
    const cover = `${owner}/20000000-0000-4000-8000-000000000001.webp`;
    const photo = `${owner}/20000000-0000-4000-8000-000000000002.webp`;
    const pdf = `${owner}/20000000-0000-4000-8000-000000000003.pdf`;
    const unrelated = `${owner}/20000000-0000-4000-8000-000000000004.webp`;
    for(const path of [cover,photo,pdf,unrelated]) await as(db,owner,"insert into storage.objects(bucket_id,name,owner_id) values('media',$1,$2)",[path,owner]);
    const attached = {...payload,coverPath:cover,filePath:pdf,photos:[{path:photo,caption:'Pemilik'}]};
    await as(db,member,'select save_content($1,$2,$3,null)',[draft,'article',payload]);
    await as(db,owner,'select save_content($1,$2,$3,1)',[draft,'article',attached]);
    assert.equal((await as(db,member,'select name from storage.objects')).rows.length,3);
    assert.equal((await as(db,other,'select name from storage.objects')).rows.length,0);
    assert.equal((await as(db,'','select name from storage.objects')).rows.length,0);
    await as(db,member,'select save_content($1,$2,$3,2)',[draft,'article',{...attached,title:'Revisi teks',photos:[{path:photo,caption:'Revisi keterangan'}]}]);
    await assert.rejects(as(db,member,'select save_content(null,$1,$2,null)',['article',attached]),/milik|media/i);
    await assert.rejects(as(db,member,'select save_content($1,$2,$3,3)',[draft,'article',{...attached,coverPath:unrelated}]),/milik|media/i);
    await as(db,member,'select submit_content($1,3)',[draft]);
    await as(db,owner,"select publish_content($1,4,'internal')",[draft]);
    // The same item's snapshot retains permission if the next draft temporarily removes it.
    await as(db,member,'select save_content($1,$2,$3,5)',[draft,'article',payload]);
    await as(db,member,'select save_content($1,$2,$3,6)',[draft,'article',attached]);
    await as(db,owner,'select update_member($1,$2,false)',[member,'Anggota']);
    assert.equal((await as(db,member,'select name from storage.objects')).rows.length,0);
    await assert.rejects(as(db,member,'select save_content($1,$2,$3,7)',[draft,'article',attached]),/aktif|izin/i);
  } finally { await db.close(); }
});
