-- Apply once through Supabase migrations. App writes go exclusively through RPCs.
begin;
revoke create on schema public from public,anon,authenticated;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check (length(display_name) between 1 and 120),
 role text not null default 'member' check (role in ('owner','member')),
 active boolean not null default true
);
create table public.content_items (
 id uuid primary key default gen_random_uuid(),
 kind text not null check (kind in ('program','activity','article','gallery','document','profile')),
 author_id uuid not null references public.profiles(id),
 payload jsonb not null,
 status text not null default 'draft' check (status in ('draft','submitted','published','archived')),
 version integer not null default 1 check(version > 0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.publications (
 id uuid primary key references public.content_items(id) on delete cascade,
 kind text not null, author_id uuid not null references public.profiles(id), payload jsonb not null,
 visibility text not null default 'internal' check(visibility in ('internal','public')),
 published_at timestamptz not null default now()
);
create table public.budgets (
 id uuid primary key default gen_random_uuid(), title text not null check(length(title) between 1 and 160),
 program_id uuid references public.content_items(id),
 amount bigint not null check(amount between 0 and 9007199254740991),
 note text not null default '' check(length(note)<=2000),
 visibility text not null default 'internal' check(visibility in ('internal','public'))
);
create table public.site_settings(id boolean primary key default true check(id), payload jsonb not null);
insert into public.site_settings(payload) values ('{"name":"BHUMAKARSA","tagline":"Berakar pada bumi, bergerak untuk negeri.","description":"Langkah kecil, dampak berarti. Kami adalah KKM 10 UIN Malang, tumbuh bersama masyarakat melalui pengabdian dan kepedulian pada bumi.","about":"BHUMAKARSA melambangkan pengabdian yang berangkat dari kepedulian terhadap lingkungan dan masyarakat setempat. Kami percaya perubahan bermula dari kemauan untuk mendengar, belajar, dan bergerak bersama.","village":"","district":"","regency":"","period":"","email":"","whatsapp":"","instagram":"","mapsUrl":""}');
create index content_author_idx on public.content_items(author_id);
create index publications_kind_idx on public.publications(kind,visibility,published_at desc);
create function public.is_active() returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select exists(select 1 from public.profiles where id=auth.uid() and active)
$$;
create function public.is_owner() returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select exists(select 1 from public.profiles where id=auth.uid() and active and role='owner')
$$;
create function public.require_active() returns void language plpgsql stable security definer set search_path=public,pg_temp as $$
 begin if not public.is_active() then raise exception 'Akun aktif diperlukan.'; end if; end
$$;
create function public.require_owner() returns void language plpgsql stable security definer set search_path=public,pg_temp as $$
 begin if not public.is_owner() then raise exception 'Izin pemilik diperlukan.'; end if; end
$$;
create function public.valid_media_path(path text) returns boolean language sql immutable as $$
 select path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|pdf)$'
$$;
create function public.payload_paths(p jsonb) returns setof text language sql immutable set search_path=public,pg_temp as $$
 select p->>'coverPath' where coalesce(p->>'coverPath','')<>''
 union select p->>'filePath' where coalesce(p->>'filePath','')<>''
 union select photo->>'path' from jsonb_array_elements(coalesce(p->'photos','[]'::jsonb)) photo
$$;
create function public.validate_payload(p jsonb,p_existing_paths text[] default array[]::text[]) returns void language plpgsql stable security definer set search_path=public,pg_temp as $$
 declare k text; v jsonb; asset text; photo jsonb;
 begin
 if jsonb_typeof(p) is distinct from 'object' or octet_length(p::text)>500000 then raise exception 'Payload tidak valid.'; end if;
 if (select count(*) from jsonb_object_keys(p))<>13 then raise exception 'Payload harus memuat semua field.'; end if;
 for k,v in select * from jsonb_each(p) loop
  if k not in ('title','summary','body','date','time','location','coverPath','filePath','videoUrl','position','department','programId','photos') then raise exception 'Field payload tidak dikenal.'; end if;
  if k<>'photos' and (jsonb_typeof(v)<>'string' or length(p->>k)>case when k='body' then 100000 when k='summary' then 1000 else 1000 end) then raise exception 'Field payload tidak valid.'; end if;
 end loop;
 if coalesce(length(trim(p->>'title')),0) not between 1 and 160 or jsonb_typeof(p->'photos') is distinct from 'array' then raise exception 'Judul/foto tidak valid.'; end if;
 if jsonb_array_length(p->'photos')>100 then raise exception 'Maksimal 100 foto.'; end if;
 for photo in select * from jsonb_array_elements(p->'photos') loop
  if jsonb_typeof(photo)<>'object' or jsonb_typeof(photo->'path') is distinct from 'string' or jsonb_typeof(photo->'caption') is distinct from 'string' or length(photo->>'caption')>500 or (select count(*) from jsonb_object_keys(photo))<>2 then raise exception 'Foto tidak valid.'; end if;
 end loop;
 if coalesce(p->>'videoUrl','')<>'' and p->>'videoUrl' !~ '^https://(www\.)?(youtube\.com/watch\?v=[A-Za-z0-9_-]+([&][A-Za-z0-9_=&%-]+)?|youtu\.be/[A-Za-z0-9_-]+|vimeo\.com/[0-9]+)$' then raise exception 'Tautan video tidak valid.'; end if;
 if coalesce(p->>'date','')<>'' then perform (p->>'date')::date; end if;
 if coalesce(p->>'time','')<>'' and p->>'time' !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'Waktu tidak valid.'; end if;
 if coalesce(p->>'programId','')<>'' and not exists(select 1 from public.content_items where id=(p->>'programId')::uuid and kind='program') then raise exception 'Program tidak ditemukan.'; end if;
 for asset in select * from public.payload_paths(p) loop
  if not public.valid_media_path(asset) or (not public.is_owner() and split_part(asset,'/',1)<>auth.uid()::text and not asset=any(coalesce(p_existing_paths,array[]::text[]))) then raise exception 'Media harus milik sendiri atau sudah terpasang pada konten ini.'; end if;
  if not exists(select 1 from storage.objects where bucket_id='media' and name=asset) then raise exception 'Media belum diunggah.'; end if;
 end loop;
 if coalesce(p->>'coverPath','')<>'' and p->>'coverPath' !~ '\.webp$' then raise exception 'Sampul harus WebP.'; end if;
 if coalesce(p->>'filePath','')<>'' and p->>'filePath' !~ '\.pdf$' then raise exception 'Dokumen harus PDF.'; end if;
 if exists(select 1 from jsonb_array_elements(p->'photos') x where x->>'path' !~ '\.webp$') then raise exception 'Foto harus WebP.'; end if;
 end
$$;
create function public.save_content(p_id uuid,p_kind text,p_payload jsonb,p_version integer) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
 declare item public.content_items; result uuid;
 begin
 perform public.require_active();
 select * into item from public.content_items where id=p_id for update;
 if found then
  if item.author_id<>auth.uid() and not public.is_owner() then raise exception 'Izin: hanya draf milik sendiri.'; end if;
  if item.version is distinct from p_version then raise exception 'Versi berubah. Muat ulang sebelum menyimpan.'; end if;
  if item.kind<>p_kind then raise exception 'Jenis konten tidak dapat diubah.'; end if;
  perform public.validate_payload(p_payload,array(
   select asset from public.payload_paths(item.payload) asset
   union
   select asset from public.publications publication, lateral public.payload_paths(publication.payload) asset where publication.id=item.id
  ));
  update public.content_items set payload=p_payload,status='draft',version=version+1,updated_at=now() where id=p_id returning id into result;
 else
  if p_version is not null then raise exception 'Konten tidak ditemukan.'; end if;
  perform public.validate_payload(p_payload);
  insert into public.content_items(id,kind,author_id,payload) values(coalesce(p_id,gen_random_uuid()),p_kind,auth.uid(),p_payload) returning id into result;
 end if;
 return result;
 end
$$;
create function public.submit_content(p_id uuid,p_version integer) returns void language plpgsql security definer set search_path=public,pg_temp as $$
 declare item public.content_items;
 begin
 perform public.require_active(); select * into item from public.content_items where id=p_id for update;
 if not found or (item.author_id<>auth.uid() and not public.is_owner()) then raise exception 'Izin konten ditolak.'; end if;
 if item.version is distinct from p_version then raise exception 'Versi berubah. Muat ulang.'; end if;
 if item.status<>'draft' then raise exception 'Hanya draf dapat diajukan.'; end if;
 update public.content_items set status='submitted',version=version+1,updated_at=now() where id=p_id;
 end
$$;
create function public.publish_content(p_id uuid,p_version integer,p_visibility text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
 declare item public.content_items;
 begin
 perform public.require_owner(); select * into item from public.content_items where id=p_id for update;
 if not found then raise exception 'Konten tidak ditemukan.'; end if;
 if item.version is distinct from p_version then raise exception 'Versi berubah. Muat ulang.'; end if;
 if item.status not in ('submitted','draft') then raise exception 'Konten harus diajukan/draf.'; end if;
 perform public.validate_payload(item.payload);
 insert into public.publications(id,kind,author_id,payload,visibility) values(item.id,item.kind,item.author_id,item.payload,p_visibility)
 on conflict(id) do update set payload=excluded.payload,visibility=excluded.visibility,published_at=now();
 update public.content_items set status='published',version=version+1,updated_at=now() where id=p_id;
 end
$$;
create function public.archive_content(p_id uuid,p_version integer) returns void language plpgsql security definer set search_path=public,pg_temp as $$
 declare item public.content_items;
 begin
 perform public.require_owner(); select * into item from public.content_items where id=p_id for update;
 if not found then raise exception 'Konten tidak ditemukan.'; end if;
 if item.version is distinct from p_version then raise exception 'Versi berubah. Muat ulang.'; end if;
 delete from public.publications where id=p_id;
 update public.content_items set status='archived',version=version+1,updated_at=now() where id=p_id;
 end
$$;
create function public.unpublish_content(p_id uuid) returns void language plpgsql security definer set search_path=public,pg_temp as $$
 begin
 perform public.require_owner(); perform 1 from public.content_items where id=p_id for update;
 if not found then raise exception 'Konten tidak ditemukan.'; end if;
 delete from public.publications where id=p_id;
 update public.content_items set status='draft',version=version+1,updated_at=now() where id=p_id;
 end
$$;
create function public.save_budget(p_id uuid,p_title text,p_program_id uuid,p_amount bigint,p_note text,p_visibility text) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
 declare result uuid;
 begin
 perform public.require_owner();
 if p_program_id is not null and not exists(select 1 from public.content_items where id=p_program_id and kind='program') then raise exception 'Program tidak ditemukan.'; end if;
 if p_id is not null and not exists(select 1 from public.budgets where id=p_id) then raise exception 'Anggaran tidak ditemukan.'; end if;
 insert into public.budgets(id,title,program_id,amount,note,visibility) values(coalesce(p_id,gen_random_uuid()),p_title,p_program_id,p_amount,p_note,p_visibility)
 on conflict(id) do update set title=excluded.title,program_id=excluded.program_id,amount=excluded.amount,note=excluded.note,visibility=excluded.visibility returning id into result;
 return result;
 end
$$;
create function public.delete_budget(p_id uuid) returns void language plpgsql security definer set search_path=public,pg_temp as $$
 begin perform public.require_owner(); delete from public.budgets where id=p_id; if not found then raise exception 'Anggaran tidak ditemukan.'; end if; end
$$;
create function public.save_settings(p_payload jsonb) returns void language plpgsql security definer set search_path=public,pg_temp as $$
 declare k text; v jsonb;
 begin
 perform public.require_owner();
 if jsonb_typeof(p_payload) is distinct from 'object' or (select count(*) from jsonb_object_keys(p_payload))<>12 then raise exception 'Pengaturan tidak valid.'; end if;
 for k,v in select * from jsonb_each(p_payload) loop
 if k not in ('name','tagline','description','about','village','district','regency','period','email','whatsapp','instagram','mapsUrl') or jsonb_typeof(v)<>'string' or length(p_payload->>k)>10000 then raise exception 'Pengaturan tidak valid.'; end if;
 end loop;
 if length(trim(p_payload->>'name')) not between 1 and 160 then raise exception 'Nama tidak valid.'; end if;
 if p_payload->>'mapsUrl'<>'' and p_payload->>'mapsUrl' !~ '^https://(www\.)?(google\.com/maps|maps\.google\.com|maps\.app\.goo\.gl|goo\.gl/maps)(/|\?|$)' then raise exception 'Tautan peta tidak valid.'; end if;
 if p_payload->>'instagram'<>'' and p_payload->>'instagram' !~ '^https://(www\.)?instagram\.com/[A-Za-z0-9_.]+/?$' then raise exception 'Tautan Instagram tidak valid.'; end if;
 if p_payload->>'whatsapp'<>'' and p_payload->>'whatsapp' !~ '^[0-9+ ()-]{6,25}$' then raise exception 'WhatsApp tidak valid.'; end if;
 if p_payload->>'email'<>'' and p_payload->>'email' !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Email tidak valid.'; end if;
 update public.site_settings set payload=p_payload where id=true;
 end
$$;
create function public.update_member(p_id uuid,p_display_name text,p_active boolean) returns void language plpgsql security definer set search_path=public,pg_temp as $$
 begin
 perform public.require_owner();
 if p_id=auth.uid() and p_active is distinct from true then raise exception 'Tidak dapat menonaktifkan akun sendiri.'; end if;
 update public.profiles set display_name=p_display_name,active=p_active where id=p_id;
 if not found then raise exception 'Anggota tidak ditemukan.'; end if;
 end
$$;
alter table public.profiles enable row level security;
alter table public.content_items enable row level security;
alter table public.publications enable row level security;
alter table public.budgets enable row level security;
alter table public.site_settings enable row level security;
create policy profiles_read on public.profiles for select to authenticated using(public.is_active() and (id=auth.uid() or public.is_owner()));
create policy drafts_read on public.content_items for select to authenticated using(public.is_active() and (author_id=auth.uid() or public.is_owner()));
create policy publications_read on public.publications for select to anon,authenticated using(visibility='public' or public.is_active());
create policy budgets_read on public.budgets for select to anon,authenticated using(visibility='public' or public.is_active());
create policy settings_read on public.site_settings for select to anon,authenticated using(true);
revoke all on public.profiles,public.content_items,public.publications,public.budgets,public.site_settings from anon,authenticated;
grant usage on schema public to anon,authenticated;
grant select on public.profiles,public.content_items,public.publications,public.budgets,public.site_settings to anon,authenticated;
-- Explicit function grants prevent anonymous invocation of mutation/validation helpers.
revoke execute on function public.is_active(),public.is_owner(),public.require_active(),public.require_owner(),public.valid_media_path(text),public.payload_paths(jsonb),public.validate_payload(jsonb,text[]),public.save_content(uuid,text,jsonb,integer),public.submit_content(uuid,integer),public.publish_content(uuid,integer,text),public.archive_content(uuid,integer),public.unpublish_content(uuid),public.save_budget(uuid,text,uuid,bigint,text,text),public.delete_budget(uuid),public.save_settings(jsonb),public.update_member(uuid,text,boolean) from public;
grant execute on function public.is_active(),public.is_owner(),public.valid_media_path(text),public.payload_paths(jsonb) to anon,authenticated;
grant execute on function public.save_content(uuid,text,jsonb,integer),public.submit_content(uuid,integer),public.publish_content(uuid,integer,text),public.archive_content(uuid,integer),public.unpublish_content(uuid),public.save_budget(uuid,text,uuid,bigint,text,text),public.delete_budget(uuid),public.save_settings(jsonb),public.update_member(uuid,text,boolean) to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('media','media',false,10485760,array['image/webp','application/pdf']) on conflict(id) do update set public=false,file_size_limit=10485760,allowed_mime_types=array['image/webp','application/pdf'];
create function public.can_read_media(path text) returns boolean language sql stable security definer set search_path=public,pg_temp as $$
 select (public.is_active() and (public.is_owner() or split_part(path,'/',1)=auth.uid()::text))
 or exists(select 1 from public.content_items i, lateral public.payload_paths(i.payload) asset where asset=path and i.author_id=auth.uid() and i.status<>'archived' and public.is_active())
 or exists(select 1 from public.publications p, lateral public.payload_paths(p.payload) asset where asset=path and (p.visibility='public' or public.is_active()))
$$;
revoke execute on function public.can_read_media(text) from public;
grant execute on function public.can_read_media(text) to anon,authenticated;
create policy media_read on storage.objects for select to anon,authenticated using(bucket_id='media' and public.can_read_media(name));
create policy media_insert on storage.objects for insert to authenticated with check(bucket_id='media' and public.is_active() and split_part(name,'/',1)=auth.uid()::text and public.valid_media_path(name) and (metadata is null or ((metadata->>'size')::bigint between 0 and case when name like '%.webp' then 2097152 else 10485760 end)));
-- No UPDATE or DELETE policy: referenced media stays immutable, including old snapshots.
do $$ begin if exists(select 1 from pg_roles where rolname='service_role') then
 grant all on public.profiles,public.content_items,public.publications,public.budgets,public.site_settings to service_role;
 end if; end $$;
commit;
