begin;

update public.site_settings
set payload = payload || '{"village":"Gubugklakah","district":"Poncokusumo","regency":"Kabupaten Malang"}'::jsonb
where id = true
  and coalesce(trim(payload->>'village'), '') = ''
  and coalesce(trim(payload->>'district'), '') = ''
  and coalesce(trim(payload->>'regency'), '') = '';

update public.site_settings
set payload = payload || '{"instagram":"https://www.instagram.com/kkm_bhumakarsa/"}'::jsonb
where id = true and coalesce(trim(payload->>'instagram'), '') = '';

update public.site_settings
set payload = payload || '{"tiktok":"https://www.tiktok.com/@kkm.bhumakarsa"}'::jsonb
where id = true and coalesce(trim(payload->>'tiktok'), '') = '';

update public.site_settings
set payload = payload || '{"email":"kkmbhumakarsa@gmail.com"}'::jsonb
where id = true and coalesce(trim(payload->>'email'), '') = '';

create or replace function public.save_settings(p_payload jsonb) returns void language plpgsql security definer set search_path=public,pg_temp as $$
 declare k text; v jsonb;
 begin
 perform public.require_owner();
 if jsonb_typeof(p_payload) is distinct from 'object' then raise exception 'Pengaturan tidak valid.'; end if;
 if not p_payload ?& array['name','tagline','description','about','village','district','regency','period','email','whatsapp','instagram','mapsUrl'] then raise exception 'Pengaturan tidak valid.'; end if;
 for k,v in select * from jsonb_each(p_payload) loop
 if k not in ('name','tagline','description','about','village','district','regency','period','email','whatsapp','instagram','mapsUrl','tiktok') or jsonb_typeof(v)<>'string' or length(p_payload->>k)>10000 then raise exception 'Pengaturan tidak valid.'; end if;
 end loop;
 if length(trim(p_payload->>'name')) not between 1 and 160 then raise exception 'Nama tidak valid.'; end if;
 if p_payload->>'mapsUrl'<>'' and p_payload->>'mapsUrl' !~ '^https://(www\.)?(google\.com/maps|maps\.google\.com|maps\.app\.goo\.gl|goo\.gl/maps)(/|\?|$)' then raise exception 'Tautan peta tidak valid.'; end if;
 if p_payload->>'instagram'<>'' and p_payload->>'instagram' !~ '^https://(www\.)?instagram\.com/[A-Za-z0-9_.]+/?$' then raise exception 'Tautan Instagram tidak valid.'; end if;
 if p_payload->>'tiktok'<>'' and p_payload->>'tiktok' !~ '^https://(www\.)?tiktok\.com/@[A-Za-z0-9_.]+/?$' then raise exception 'Tautan TikTok tidak valid.'; end if;
 if p_payload->>'whatsapp'<>'' and p_payload->>'whatsapp' !~ '^[0-9+ ()-]{6,25}$' then raise exception 'WhatsApp tidak valid.'; end if;
 if p_payload->>'email'<>'' and p_payload->>'email' !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Email tidak valid.'; end if;
 update public.site_settings set payload = case
   when p_payload ? 'tiktok' then p_payload
   else p_payload || jsonb_build_object('tiktok', coalesce(payload->>'tiktok', ''))
 end where id=true;
 end
$$;

commit;
