begin;

create table public.account_requests (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (length(trim(display_name)) between 1 and 120),
  email text not null unique check (email = lower(trim(email)) and length(email) <= 320),
  fingerprint_hash text not null check (fingerprint_hash ~ '^[0-9a-f]{64}$'),
  status text not null default 'pending' check (status in ('pending', 'processing')),
  created_at timestamptz not null default now(),
  processing_until timestamptz
);
create index account_requests_status_created_idx on public.account_requests(status, created_at);

-- One keyed row per request source keeps raw IP addresses out of the database.
create table public.account_request_limits (
  fingerprint_hash text primary key check (fingerprint_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0)
);
create index account_request_limits_window_idx on public.account_request_limits(window_started_at);

alter table public.account_requests enable row level security;
alter table public.account_request_limits enable row level security;
revoke all on public.account_requests, public.account_request_limits from public, anon, authenticated;
grant select on public.account_requests to authenticated;
create policy account_requests_owner_read on public.account_requests
  for select to authenticated using (public.is_active() and public.is_owner());

create function public.submit_account_request(p_display_name text, p_email text, p_fingerprint_hash text)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare
  current_count integer;
  normalized_email text;
begin
  if p_display_name is null or length(trim(p_display_name)) not between 1 and 120
    or p_email is null or length(trim(p_email)) > 320
    or p_fingerprint_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Permintaan akun tidak valid.';
  end if;
  normalized_email := lower(trim(p_email));

  -- Prevent concurrent requests from bypassing both the source limit and queue cap.
  perform pg_advisory_xact_lock(741112);
  delete from public.account_request_limits where window_started_at < now() - interval '30 days';
  insert into public.account_request_limits(fingerprint_hash, window_started_at, request_count)
  values (p_fingerprint_hash, now(), 1)
  on conflict (fingerprint_hash) do update set
    window_started_at = case
      when public.account_request_limits.window_started_at <= now() - interval '1 hour' then now()
      else public.account_request_limits.window_started_at
    end,
    request_count = case
      when public.account_request_limits.window_started_at <= now() - interval '1 hour' then 1
      else public.account_request_limits.request_count + 1
    end
  returning request_count into current_count;
  if current_count > 5 then return false; end if;
  if (select count(*) from public.account_requests) >= 500 then return false; end if;

  -- Never reveal whether an email already has an account. Existing members use sign-in/recovery.
  if exists (select 1 from auth.users where lower(email) = normalized_email) then return true; end if;
  insert into public.account_requests(display_name, email, fingerprint_hash)
  values (trim(p_display_name), normalized_email, p_fingerprint_hash)
  on conflict (email) do nothing;
  return true;
end
$$;

create function public.claim_account_request(p_id uuid)
returns table(display_name text, email text, existing_user_id uuid)
language plpgsql security definer set search_path=public,pg_temp as $$
begin
  perform public.require_owner();
  return query
    update public.account_requests request
    set status='processing', processing_until=now()+interval '10 minutes'
    where request.id=p_id and (
      request.status='pending' or
      (request.status='processing' and request.processing_until < now())
    )
    returning request.display_name, request.email,
      (select auth_user.id from auth.users auth_user where lower(auth_user.email)=request.email limit 1);
  if not found then raise exception 'Permintaan tidak ditemukan atau sedang diproses.'; end if;
end
$$;

create function public.release_account_request(p_id uuid) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
begin
  perform public.require_owner();
  update public.account_requests set status='pending', processing_until=null
  where id=p_id and status='processing';
end
$$;

create function public.complete_account_request(p_id uuid) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
begin
  perform public.require_owner();
  delete from public.account_requests where id=p_id and status='processing';
  if not found then raise exception 'Permintaan tidak ditemukan atau belum diproses.'; end if;
end
$$;

create function public.remove_account_request(p_id uuid) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
begin
  perform public.require_owner();
  delete from public.account_requests where id=p_id and (
    status='pending' or (status='processing' and processing_until < now())
  );
  if not found then raise exception 'Permintaan tidak ditemukan atau sedang diproses.'; end if;
end
$$;

revoke execute on function public.submit_account_request(text,text,text), public.claim_account_request(uuid),
  public.release_account_request(uuid), public.complete_account_request(uuid), public.remove_account_request(uuid)
  from public, anon, authenticated;
grant execute on function public.submit_account_request(text,text,text) to service_role;
grant execute on function public.claim_account_request(uuid), public.release_account_request(uuid),
  public.complete_account_request(uuid), public.remove_account_request(uuid) to authenticated;

commit;
