import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const owner = '00000000-0000-4000-8000-000000000001';
const member = '00000000-0000-4000-8000-000000000002';
const other = '00000000-0000-4000-8000-000000000003';
const draft = '00000000-0000-4000-8000-000000000004';
const payload = { title: 'Judul', summary: '', body: '', date: '', time: '', location: '', coverPath: '', filePath: '', videoUrl: '', position: '', department: '', programId: '', photos: [] };
async function database() {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
    create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
    create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects(id uuid default gen_random_uuid(), bucket_id text, name text, owner_id text, metadata jsonb);
    alter table storage.objects enable row level security;
    grant usage on schema auth, storage to anon, authenticated; grant select, insert, update, delete on storage.objects to anon, authenticated;`);
  const sql = await readFile('supabase/migrations/202611270001_initial.sql', 'utf8').catch(() => '');
  await db.exec(sql);
  return db;
}
async function as(db: PGlite, id: string, sql: string, params: unknown[] = []) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
  await db.exec(id ? 'set role authenticated' : 'set role anon');
  return db.query(sql, params);
}
test('migration creates database authorization boundary', async () => {
  const db = await database();
  const result = await db.query<{present: boolean}>("select to_regclass('public.content_items') is not null as present");
  assert.equal(result.rows[0].present, true);
  await db.close();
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
